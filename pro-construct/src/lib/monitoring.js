/**
 * Dependency-free error monitoring.
 *
 * Captures uncaught errors and unhandled promise rejections and, if a webhook is
 * configured via VITE_ERROR_WEBHOOK, ships a compact JSON payload. Otherwise it
 * logs in a structured way. Designed to be a drop-in seam: swap captureError's
 * body for a Sentry/LogRocket call later without touching call sites.
 */

const env = (key) => {
  try {
    return import.meta.env?.[key];
  } catch {
    return undefined;
  }
};

const WEBHOOK = env('VITE_ERROR_WEBHOOK');
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

let installed = false;

export function captureError(error, context = {}) {
  const payload = {
    message: error?.message || String(error),
    stack: error?.stack || null,
    context,
    version: APP_VERSION,
    url: typeof location !== 'undefined' ? location.href : null,
    ts: new Date().toISOString(),
  };

   
  console.error('[monitoring]', payload.message, context);

  if (WEBHOOK && typeof fetch === 'function') {
    try {
      fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* never let monitoring throw */
    }
  }
}

export function initMonitoring() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  window.addEventListener('error', (e) => {
    captureError(e.error || new Error(e.message), { kind: 'window.onerror' });
  });

  window.addEventListener('unhandledrejection', (e) => {
    const reason = e.reason instanceof Error ? e.reason : new Error(String(e.reason));
    captureError(reason, { kind: 'unhandledrejection' });
  });
}
