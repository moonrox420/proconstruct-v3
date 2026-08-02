/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { initAuth, subscribeToAuth } from '@/lib/auth';
import { firebaseConfigError } from '@/lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState(firebaseConfigError || '');

  const start = useCallback(() => {
    setAuthError('');
    initAuth().catch((err) => {
      setAuthError(err instanceof Error ? err.message : 'Authentication initialization failed.');
    });
  }, []);

  useEffect(() => {
    // Hard stop if Firebase config itself is broken — no point attempting auth.
    if (firebaseConfigError) {
      setAuthReady(true);
      return undefined;
    }

    start();
    const unsubscribe = subscribeToAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [start]);

  return (
    <AuthContext.Provider value={{ user, authReady, authError, retry: start }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
