import { useMemo } from 'react';
import { History, Layers, CheckSquare, Cloud, ArrowRight, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useUserCollection } from '@/hooks/useUserCollection';
import { COLLECTIONS } from '@/lib/collections';
import { formatCurrency, formatDate } from '@/lib/format';
import { computeTotal } from '@/lib/pricing';

function StatCard({ icon: Icon, accent, label, value }) {
  return (
    <div className="bg-slate-900/40 border border-slate-800 p-7 rounded-[2.5rem]">
      <Icon className={`${accent} mb-5`} aria-hidden="true" />
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{label}</p>
      <p className="text-4xl font-black text-white mt-1">{value}</p>
    </div>
  );
}

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const { t, unitCosts } = useSettings();
  const { data: estimates } = useUserCollection(user?.uid, COLLECTIONS.estimates);
  const { data: tasks } = useUserCollection(user?.uid, COLLECTIONS.tasks);

  const totalValue = useMemo(
    () => estimates.reduce((sum, e) => sum + computeTotal(e.materials || [], unitCosts).total, 0),
    [estimates, unitCosts],
  );
  const openTasks = useMemo(() => tasks.filter((task) => !task.done).length, [tasks]);
  const recent = estimates.slice(0, 6);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
          {t('dashboard.title')}
        </h2>
        <button
          onClick={() => onNavigate('estimate')}
          className="flex items-center gap-2 bg-neon text-slate-950 px-6 py-3 rounded-2xl font-black text-xs uppercase shadow-neon active:scale-95 transition-all"
        >
          {t('dashboard.startCta')} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={History}
          accent="text-neon"
          label={t('dashboard.estimates')}
          value={estimates.length}
        />
        <StatCard
          icon={Layers}
          accent="text-emerald-400"
          label={t('dashboard.totalValue')}
          value={formatCurrency(totalValue)}
        />
        <StatCard
          icon={CheckSquare}
          accent="text-amber-400"
          label={t('dashboard.tasksOpen')}
          value={openTasks}
        />
        <StatCard
          icon={Cloud}
          accent="text-emerald-400"
          label={t('dashboard.sync')}
          value={<span className="text-emerald-400">{t('dashboard.active')}</span>}
        />
      </div>

      <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[3rem]">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3">
          <History className="text-neon" size={20} aria-hidden="true" /> {t('dashboard.recent')}
        </h3>

        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">{t('dashboard.empty')}</p>
        ) : (
          <ul className="space-y-3">
            {recent.map((est) => (
              <li
                key={est.id}
                className="flex items-center justify-between gap-4 bg-slate-950/40 border border-white/5 p-4 rounded-2xl"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="p-2 bg-slate-900 rounded-xl text-neon shrink-0">
                    <FileText size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white uppercase truncate">
                      {est.tradeName || est.trade || 'Takeoff'}
                    </p>
                    <p className="mono text-[10px] text-slate-500">{formatDate(est.timestamp)}</p>
                  </div>
                </div>
                <span className="mono text-sm font-black text-neon shrink-0">
                  {formatCurrency(computeTotal(est.materials || [], unitCosts).total)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
