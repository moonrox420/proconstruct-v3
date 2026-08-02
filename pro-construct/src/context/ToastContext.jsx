/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = { success: CheckCircle2, error: AlertTriangle, info: Info };
const ACCENTS = {
  success: 'border-emerald-500/40 text-emerald-300',
  error: 'border-red-500/40 text-red-300',
  info: 'border-neon/40 text-neon',
};

let counter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, ttl = 4000) => {
      counter += 1;
      const id = counter;
      setToasts((list) => [...list, { id, type, message }]);
      if (ttl > 0) setTimeout(() => dismiss(id), ttl);
      return id;
    },
    [dismiss],
  );

  const api = useMemo(
    () => ({
      push,
      dismiss,
      success: (m, ttl) => push('success', m, ttl),
      error: (m, ttl) => push('error', m, ttl),
      info: (m, ttl) => push('info', m, ttl),
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[4000] flex flex-col gap-3 w-[min(92vw,360px)]"
        role="region"
        aria-label="Notifications"
      >
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || Info;
          return (
            <div
              key={t.id}
              role="alert"
              className={`glass border ${ACCENTS[t.type] || ACCENTS.info} rounded-2xl px-4 py-3 flex items-start gap-3 shadow-2xl animate-in fade-in slide-in-from-bottom-2`}
            >
              <Icon size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <p className="flex-1 text-xs text-slate-200 leading-relaxed">{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                className="text-slate-500 hover:text-white shrink-0"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
