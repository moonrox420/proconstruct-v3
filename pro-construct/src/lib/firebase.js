/**
 * Single source of truth for Firebase initialization.
 * Replaces the previous duplicated firebase.js / firebaseConfig.js setup.
 */
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  connectFirestoreEmulator,
} from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const env = (key) => {
  try {
    return import.meta.env?.[key];
  } catch {
    return undefined;
  }
};

const runtime = (key) => (typeof globalThis !== 'undefined' ? globalThis[key] : undefined);

function buildConfigFromDiscreteEnv() {
  const config = {
    apiKey: env('VITE_FIREBASE_API_KEY'),
    authDomain: env('VITE_FIREBASE_AUTH_DOMAIN'),
    projectId: env('VITE_FIREBASE_PROJECT_ID'),
    storageBucket: env('VITE_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: env('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: env('VITE_FIREBASE_APP_ID'),
    measurementId: env('VITE_FIREBASE_MEASUREMENT_ID') || undefined,
  };
  const hasRequired = config.apiKey && config.authDomain && config.projectId && config.appId;
  return hasRequired ? config : null;
}

function resolveConfig() {
  // Priority: runtime global > JSON env string > discrete env vars.
  const runtimeConfig = runtime('__firebase_config');
  if (runtimeConfig) {
    return typeof runtimeConfig === 'string' ? JSON.parse(runtimeConfig) : runtimeConfig;
  }

  const jsonConfig = env('VITE_FIREBASE_CONFIG');
  if (jsonConfig) {
    return JSON.parse(jsonConfig);
  }

  return buildConfigFromDiscreteEnv();
}

const FALLBACK_CONFIG = {
  apiKey: 'MISSING_FIREBASE_API_KEY',
  authDomain: 'missing.firebaseapp.com',
  projectId: 'missing-firebase-project',
  appId: '1:000000000000:web:0000000000000000',
};

let config = FALLBACK_CONFIG;
export let firebaseConfigError = '';

try {
  const resolved = resolveConfig();
  if (!resolved) {
    throw new Error(
      'Missing Firebase config. Set the VITE_FIREBASE_* variables in your .env file ' +
        '(copy .env.example to get started).',
    );
  }
  config = resolved;
} catch (error) {
  firebaseConfigError =
    error instanceof Error ? error.message : 'Failed to parse Firebase configuration.';
   
  console.error('[Firebase]', firebaseConfigError);
}

export const app = initializeApp(config);
export const auth = getAuth(app);

// Enable offline persistence (multi-tab safe) so the app works on poor-signal
// job sites. Falls back to in-memory Firestore if IndexedDB is unavailable.
let firestore;
try {
  firestore = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
} catch {
  firestore = getFirestore(app);
}
export const db = firestore;

export const functionsRegion = env('VITE_FUNCTIONS_REGION') || 'us-central1';
export const functions = getFunctions(app, functionsRegion);

export const appId = runtime('__app_id') || env('VITE_APP_ID') || 'pro-construct-ai';

// Wire up local emulators when explicitly requested.
if (env('VITE_USE_EMULATORS') === 'true') {
  try {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectFunctionsEmulator(functions, '127.0.0.1', 5001);
     
    console.info('[Firebase] Connected to local emulators.');
  } catch (err) {
     
    console.warn('[Firebase] Emulator connection failed:', err);
  }
}
