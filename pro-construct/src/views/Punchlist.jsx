import { useState } from 'react';
import { addDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Trash2, Check, Square } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useToast } from '@/context/ToastContext';
import { useUserCollection } from '@/hooks/useUserCollection';
import { userCol, userDoc, COLLECTIONS } from '@/lib/collections';

const PRIORITIES = [
  { id: 'low', label: 'Low', badge: 'bg-slate-700 text-slate-300' },
  { id: 'medium', label: 'Med', badge: 'bg-amber-500/20 text-amber-300' },
  { id: 'high', label: 'High', badge: 'bg-red-500/20 text-red-300' },
];

const priorityBadge = (id) => PRIORITIES.find((p) => p.id === id)?.badge || PRIORITIES[0].badge;

export default function Punchlist() {
  const { user } = useAuth();
  const { t } = useSettings();
  const toast = useToast();
  const { data: tasks, loading } = useUserCollection(user?.uid, COLLECTIONS.tasks);

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [busy, setBusy] = useState(false);

  // Open tasks first, then completed; each group already newest-first from the hook.
  const ordered = [...tasks].sort((a, b) => Number(a.done) - Number(b.done));

  const addTask = async (e) => {
    e.preventDefault();
    const text = title.trim();
    if (!text || !user) return;
    setBusy(true);
    try {
      await addDoc(userCol(user.uid, COLLECTIONS.tasks), {
        title: text,
        priority,
        done: false,
        timestamp: serverTimestamp(),
      });
      setTitle('');
      setPriority('medium');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add task.');
    } finally {
      setBusy(false);
    }
  };

  const toggle = (task) => {
    if (!user) return;
    updateDoc(userDoc(user.uid, COLLECTIONS.tasks, task.id), { done: !task.done }).catch((err) =>
      toast.error(err instanceof Error ? err.message : 'Update failed.'),
    );
  };

  const remove = (id) => {
    if (!user) return;
    deleteDoc(userDoc(user.uid, COLLECTIONS.tasks, id)).catch((err) =>
      toast.error(err instanceof Error ? err.message : 'Delete failed.'),
    );
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-3xl font-black text-white uppercase tracking-tight">
        {t('punchlist.title')}
      </h2>

      <form
        onSubmit={addTask}
        className="bg-slate-900/40 border border-slate-800 p-5 rounded-[2rem] space-y-4"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('punchlist.placeholder')}
          aria-label={t('punchlist.placeholder')}
          className="w-full bg-slate-950 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-neon"
        />
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2" role="group" aria-label="Priority">
            {PRIORITIES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPriority(p.id)}
                aria-pressed={priority === p.id}
                className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                  priority === p.id
                    ? 'border-neon text-neon bg-neon/10'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={!title.trim() || busy || !user}
            className="flex items-center gap-2 bg-neon text-slate-950 px-5 py-2.5 rounded-2xl font-black text-xs uppercase active:scale-95 transition-all disabled:opacity-40"
          >
            <Plus size={16} aria-hidden="true" /> {t('punchlist.add')}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">{t('common.loading')}</p>
      ) : ordered.length === 0 ? (
        <p className="text-sm text-slate-500">{t('punchlist.empty')}</p>
      ) : (
        <ul className="space-y-3">
          {ordered.map((task) => (
            <li
              key={task.id}
              className={`flex items-center gap-4 bg-slate-900/40 border border-slate-800 p-4 rounded-2xl ${
                task.done ? 'opacity-60' : ''
              }`}
            >
              <button
                onClick={() => toggle(task)}
                aria-label={task.done ? t('punchlist.open') : t('punchlist.done')}
                aria-pressed={task.done}
                className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center border transition-all ${
                  task.done
                    ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                    : 'border-slate-600 text-transparent hover:border-neon'
                }`}
              >
                {task.done ? <Check size={16} /> : <Square size={16} className="opacity-0" />}
              </button>
              <span
                className={`flex-1 text-sm ${
                  task.done ? 'line-through text-slate-500' : 'text-white'
                }`}
              >
                {task.title}
              </span>
              <span
                className={`mono text-[9px] font-black uppercase px-2 py-1 rounded-md ${priorityBadge(
                  task.priority,
                )}`}
              >
                {task.priority || 'low'}
              </span>
              <button
                onClick={() => remove(task.id)}
                aria-label={t('common.delete')}
                className="shrink-0 p-1.5 text-slate-500 hover:text-red-400 transition-colors"
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
