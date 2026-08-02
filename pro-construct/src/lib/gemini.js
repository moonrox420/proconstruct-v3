/**
 * Gemini client.
 *
 * PRODUCTION PATH (default & secure): calls the `analyzeBlueprint` / `consultChat`
 * Cloud Functions. The API key lives server-side and is never shipped to the browser.
 *
 * DEV-ONLY FALLBACK: when VITE_USE_DIRECT_GEMINI === 'true', calls Gemini directly
 * from the browser using VITE_GEMINI_DEV_KEY. This exposes the key in the bundle and
 * must NEVER be enabled in a hosted/production environment.
 */
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';
import { validateAndRepairTakeoff } from './takeoff';

const env = (key) => {
  try {
    return import.meta.env?.[key];
  } catch {
    return undefined;
  }
};

const useDirect = env('VITE_USE_DIRECT_GEMINI') === 'true';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

let warnedAboutDirect = false;
function warnDirect() {
  if (!warnedAboutDirect) {
    warnedAboutDirect = true;
     
    console.warn(
      '[Gemini] DIRECT browser calls are enabled (VITE_USE_DIRECT_GEMINI=true). ' +
        'Your API key is exposed. Use this for LOCAL DEV ONLY — never in production.',
    );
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

async function directGenerate(payload) {
  warnDirect();
  const apiKey = env('VITE_GEMINI_DEV_KEY');
  if (!apiKey) {
    throw new Error('VITE_USE_DIRECT_GEMINI is true but VITE_GEMINI_DEV_KEY is not set.');
  }
  const model = env('VITE_GEMINI_MODEL') || 'gemini-2.5-flash';
  const res = await fetch(`${GEMINI_BASE}/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Gemini ${res.status} ${res.statusText}`);
  }
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini.');
  return text;
}

/**
 * Analyze a blueprint image for a given trade.
 * @returns {Promise<{materials: Array<{item,quantity,notes}>, total_est: number}>}
 */
export async function analyzeBlueprint(image, trade) {
  const tradeData = { name: trade?.name || 'Selected Trade', prompt: trade?.prompt || '' };
  if (!tradeData.prompt) throw new Error('Missing trade prompt for analysis.');

  if (useDirect) {
    const img = normalizeImage(image);
    if (!img) throw new Error('Missing or invalid image data.');
    const payload = {
      contents: [
        {
          parts: [
            { text: `Analyze the blueprint for ${tradeData.name}: ${tradeData.prompt}` },
            { inlineData: { mimeType: img.mimeType, data: img.data } },
          ],
        },
      ],
      systemInstruction: {
        parts: [
          {
            text: 'You are a Senior Construction Estimator. Return ONLY valid JSON: {"materials":[{"item":string,"quantity":string,"notes":string}],"total_est":number}.',
          },
        ],
      },
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    };
    const text = await directGenerate(payload);
    return validateAndRepairTakeoff(text);
  }

  const callable = httpsCallable(functions, 'analyzeBlueprint');
  const { data } = await callable({ image, trade: tradeData });
  return validateAndRepairTakeoff(data);
}

/**
 * Ask the construction consultant a question.
 * @returns {Promise<string>} the assistant reply text
 */
export async function consultChat(message, history = []) {
  if (useDirect) {
    const payload = {
      contents: [
        ...history
          .filter((m) => m && m.text)
          .map((m) => ({
            role: m.role === 'model' ? 'model' : 'user',
            parts: [{ text: String(m.text) }],
          })),
        { role: 'user', parts: [{ text: message }] },
      ],
      systemInstruction: {
        parts: [
          {
            text: 'You are a senior construction consultant. Give concise, practical advice on building codes, materials, sequencing, and estimating.',
          },
        ],
      },
      generationConfig: { temperature: 0.6 },
    };
    return directGenerate(payload);
  }

  const callable = httpsCallable(functions, 'consultChat');
  const { data } = await callable({ message, history });
  return data?.reply || '';
}
