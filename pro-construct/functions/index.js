/**
 * ProConstruct AI — Cloud Functions (secure backend)
 * -------------------------------------------------------------------------
 * These callable functions are the ONLY place the Gemini API key is used.
 * The key is stored as a Firebase secret (GEMINI_API_KEY) and is never sent
 * to the browser. Every call requires an authenticated Firebase user.
 *
 * Setup:
 *   firebase functions:secrets:set GEMINI_API_KEY
 *   firebase deploy --only functions
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { setGlobalOptions } = require('firebase-functions/v2');
const logger = require('firebase-functions/logger');

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

// Region must match VITE_FUNCTIONS_REGION in the client .env.
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });

const DEFAULT_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const stripFences = (t) =>
  String(t || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

/** Call Gemini with exponential backoff across retriable errors. */
async function callGemini({ model, payload, apiKey, maxRetries = 4 }) {
  const url = `${GEMINI_BASE}/${model}:generateContent`;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(payload),
      });
    } catch (networkErr) {
      if (attempt === maxRetries) throw networkErr;
      await sleep(2 ** attempt * 500);
      continue;
    }

    if (response.ok) {
      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty response from Gemini.');
      return text;
    }

    const retriable = response.status === 429 || response.status >= 500;
    if (retriable && attempt < maxRetries) {
      await sleep(2 ** attempt * 500);
      continue;
    }

    const errBody = await response.text().catch(() => '');
    throw new Error(`Gemini ${response.status} ${response.statusText} ${errBody}`.trim());
  }

  throw new Error('Gemini request failed after retries.');
}

/** Try each candidate model until one succeeds. */
async function callWithFallback({ models, payload, apiKey }) {
  let lastError = null;
  for (const model of models) {
    try {
      return await callGemini({ model, payload, apiKey });
    } catch (err) {
      lastError = err;
      logger.warn(`Model "${model}" failed`, { message: err.message });
    }
  }
  throw lastError || new Error('All Gemini models failed.');
}

function requireAuth(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be signed in to use this feature.');
  }
}

function normalizeImage(image) {
  if (!image) return null;
  if (typeof image === 'string') {
    if (image.startsWith('data:') && image.includes(',')) {
      const [meta, data] = image.split(',', 2);
      const mimeType = meta.replace('data:', '').split(';')[0] || 'image/png';
      return { mimeType, data };
    }
    return { mimeType: 'image/png', data: image };
  }
  if (typeof image === 'object' && image.data) {
    return { mimeType: image.mimeType || 'image/png', data: image.data };
  }
  return null;
}

/**
 * analyzeBlueprint — vision takeoff.
 * data: { image: dataURL|string|{mimeType,data}, trade: { name, prompt } }
 * returns: { materials: [{item, quantity, notes}], total_est: number }
 */
exports.analyzeBlueprint = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 120, memory: '512MiB' },
  async (request) => {
    requireAuth(request);

    const apiKey = GEMINI_API_KEY.value();
    if (!apiKey) throw new HttpsError('failed-precondition', 'Server is missing GEMINI_API_KEY.');

    const image = normalizeImage(request.data?.image);
    if (!image) throw new HttpsError('invalid-argument', 'A blueprint image is required.');

    const trade = request.data?.trade || {};
    const tradeName = String(trade.name || 'Selected Trade');
    const tradePrompt = String(trade.prompt || '');
    if (!tradePrompt) throw new HttpsError('invalid-argument', 'A trade prompt is required.');

    const payload = {
      contents: [
        {
          parts: [
            { text: `Analyze the blueprint for ${tradeName}: ${tradePrompt}` },
            { inlineData: { mimeType: image.mimeType, data: image.data } },
          ],
        },
      ],
      systemInstruction: {
        parts: [
          {
            text:
              'You are a Senior Construction Estimator. Analyze blueprints and return ONLY ' +
              'valid JSON matching: {"materials":[{"item":string,"quantity":string,"notes":string}],"total_est":number}.',
          },
        ],
      },
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    };

    let text;
    try {
      text = await callWithFallback({ models: DEFAULT_MODELS, payload, apiKey });
    } catch (err) {
      logger.error('analyzeBlueprint failed', { message: err.message });
      throw new HttpsError('internal', 'AI analysis failed. Please try again.');
    }

    let parsed;
    try {
      parsed = JSON.parse(stripFences(text));
    } catch {
      throw new HttpsError('internal', 'AI returned malformed data. Please retry.');
    }

    if (!Array.isArray(parsed.materials)) parsed.materials = [];
    if (typeof parsed.total_est !== 'number') parsed.total_est = 0;
    return parsed;
  },
);

/**
 * consultChat — construction consultant chat.
 * data: { message: string, history?: [{ role: 'user'|'model', text: string }] }
 * returns: { reply: string }
 */
exports.consultChat = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 60, memory: '256MiB' },
  async (request) => {
    requireAuth(request);

    const apiKey = GEMINI_API_KEY.value();
    if (!apiKey) throw new HttpsError('failed-precondition', 'Server is missing GEMINI_API_KEY.');

    const message = String(request.data?.message || '').trim();
    if (!message) throw new HttpsError('invalid-argument', 'A message is required.');

    const history = Array.isArray(request.data?.history) ? request.data.history.slice(-12) : [];
    const contents = [
      ...history
        .filter((m) => m && m.text)
        .map((m) => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(m.text) }],
        })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const payload = {
      contents,
      systemInstruction: {
        parts: [
          {
            text:
              'You are a senior construction consultant. Give concise, practical advice on ' +
              'building codes, materials, sequencing, and estimating. Use plain language.',
          },
        ],
      },
      generationConfig: { temperature: 0.6 },
    };

    let text;
    try {
      text = await callWithFallback({ models: DEFAULT_MODELS, payload, apiKey });
    } catch (err) {
      logger.error('consultChat failed', { message: err.message });
      throw new HttpsError('internal', 'The consultant is unavailable right now.');
    }

    return { reply: text };
  },
);
