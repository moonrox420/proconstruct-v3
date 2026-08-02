// src/services/firebaseConfig.ts
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, Firestore, connectFirestoreEmulator } from 'firebase/firestore';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const getFirebaseConfig = (): FirebaseConfig => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (!apiKey || !projectId) {
    const errorMsg = 'Missing Firebase config. Set the VITE_FIREBASE_* variables in your .env file (copy .env.example to get started).';
    console.error(`[FirebaseInitializationError]: ${errorMsg}`);
    
    // In development, throw a clean operational error so the UI boundary catches it cleanly
    if (import.meta.env.DEV) {
      throw new Error(errorMsg);
    }
  }

  return {
    apiKey: apiKey || 'mock-api-key-for-build',
    authDomain: authDomain || 'mock-domain.firebaseapp.com',
    projectId: projectId || 'mock-project-id',
    storageBucket: storageBucket || 'mock-storage.appspot.com',
    messagingSenderId: messagingSenderId || '000000000000',
    appId: appId || '1:000000000000:web:0000000000000000000000'
  };
};

class FirebaseServiceManager {
  private static instance: FirebaseServiceManager;
  public app: FirebaseApp;
  public auth: Auth;
  public db: Firestore;

  private constructor() {
    const config = getFirebaseConfig();
    this.app = initializeApp(config);
    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app);

    // Optional: Hook up local emulators if configured via env
    if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
      try {
        connectAuthEmulator(this.auth, 'http://localhost:9099', { disableWarnings: true });
        connectFirestoreEmulator(this.db, 'localhost', 8080);
        console.info('[FirebaseServiceManager]: Connected to local Firebase emulators.');
      } catch (emulatorError) {
        console.error('[FirebaseServiceManager]: Failed to connect to emulators', emulatorError);
      }
    }
  }

  public static getInstance(): FirebaseServiceManager {
    if (!FirebaseServiceManager.instance) {
      FirebaseServiceManager.instance = new FirebaseServiceManager();
    }
    return FirebaseServiceManager.instance;
  }
}

const firebaseManager = FirebaseServiceManager.getInstance();

export const app = firebaseManager.app;
export const auth = firebaseManager.auth;
export const db = firebaseManager.db;