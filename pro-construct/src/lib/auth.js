import {
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import { auth } from './firebase';

const env = (key) => {
  try {
    return import.meta.env?.[key];
  } catch {
    return undefined;
  }
};

/**
 * Initialize the auth session.
 * Priority: custom token (if provided) -> anonymous sign-in.
 */
export async function initAuth() {
  const customToken =
    (typeof globalThis !== 'undefined' && globalThis.__initial_auth_token) ||
    env('VITE_INITIAL_AUTH_TOKEN');

  try {
    if (customToken) {
      try {
        return await signInWithCustomToken(auth, customToken);
      } catch (customTokenError) {
         
        console.warn('Custom token sign-in failed; falling back to anonymous.', customTokenError);
        return await signInAnonymously(auth);
      }
    }
    return await signInAnonymously(auth);
  } catch (err) {
     
    console.error('Auth initialization error:', err);
    throw err;
  }
}

export const subscribeToAuth = (callback) => onAuthStateChanged(auth, callback);

export const logout = () => signOut(auth);
