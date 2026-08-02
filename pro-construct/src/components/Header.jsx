import { Construction, Settings } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';

export default function Header({ onOpenSettings }) {
  const { user } = useAuth();
  const { company, t } = useSettings();

  return (
    <header className="glass z-40 border-b border-slate-800/60 px-5 sm:px-8 py-5 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-neon flex items-center justify-center shadow-neon">
          <Construction className="text-slate-950" size={22} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-lg font-black uppercase tracking-tighter text-white">
            PRO<span className="text-neon">CONSTRUCT</span>
          </h1>
          <p className="mono text-[10px] text-slate-500 uppercase font-bold tracking-widest">
            {user ? `Operator: ${user.uid.substring(0, 8)}` : 'Connecting...'}
          </p>
        </div>
      </div>

      <div className="hidden md:block mono font-black text-neon tracking-[0.2em] truncate max-w-[280px]">
        {company}
      </div>

      <button
        onClick={onOpenSettings}
        aria-label={t('common.settings')}
        className="p-3 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-neon hover:bg-neon/10 transition-all"
      >
        <Settings size={20} aria-hidden="true" />
      </button>
    </header>
  );
}
