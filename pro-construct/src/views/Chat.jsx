import { useEffect, useMemo, useRef, useState } from 'react';
import { addDoc, serverTimestamp } from 'firebase/firestore';
import { Send, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useToast } from '@/context/ToastContext';
import { useUserCollection } from '@/hooks/useUserCollection';
import { userCol, COLLECTIONS } from '@/lib/collections';
import { consultChat } from '@/lib/gemini';
import Spinner from '@/components/Spinner';

export default function Chat() {
  const { user } = useAuth();
  const { t } = useSettings();
  const toast = useToast();
  const { data } = useUserCollection(user?.uid, COLLECTIONS.chat);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  // Chat reads chronologically (oldest first); order by client createdAt.
  const messages = useMemo(
    () => [...data].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)),
    [data],
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const persist = (role, text) =>
    addDoc(userCol(user.uid, COLLECTIONS.chat), {
      role,
      text,
      createdAt: Date.now(),
      timestamp: serverTimestamp(),
    });

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || !user || sending) return;

    setInput('');
    setSending(true);

    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    try {
      await persist('user', text);
      const reply = await consultChat(text, history);
      await persist('model', reply || 'No response.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'The consultant is unavailable right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-[calc(100vh-220px)] min-h-[420px] flex flex-col max-w-3xl mx-auto">
      <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-5">
        {t('chat.title')}
      </h2>

      <div className="glass flex-1 flex flex-col rounded-[2.5rem] border border-white/10 overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
          {messages.length === 0 && !sending ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
              <MessageSquare size={48} className="mb-3" aria-hidden="true" />
              <p className="mono text-[11px] uppercase font-bold">{t('chat.empty')}</p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-4 rounded-3xl text-sm whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-neon text-slate-950 font-bold rounded-tr-sm'
                      : 'bg-slate-900/70 border border-white/10 text-slate-200 rounded-tl-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-slate-900/70 border border-white/10 text-slate-400 p-4 rounded-3xl rounded-tl-sm text-xs flex items-center gap-2">
                <Spinner size={14} /> {t('chat.thinking')}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={send} className="p-4 bg-slate-900/50 border-t border-white/10 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chat.placeholder')}
            aria-label={t('chat.placeholder')}
            className="flex-1 bg-black/40 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-neon"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || !user}
            aria-label={t('chat.send')}
            className="bg-neon text-slate-950 w-14 h-14 rounded-2xl flex items-center justify-center shadow-neon active:scale-95 transition-all disabled:opacity-40"
          >
            <Send size={20} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
