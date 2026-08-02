import { NAV_ITEMS } from '@/config/nav';
import { useSettings } from '@/context/SettingsContext';

/** Desktop vertical navigation (hidden on small screens). */
export default function Sidebar({ active, onChange }) {
  const { t } = useSettings();

  return (
    <nav
      aria-label="Primary"
      className="hidden md:flex w-24 border-r border-slate-800/60 flex-col items-center py-10 gap-6"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            aria-label={t(item.labelKey)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${
              isActive
                ? 'bg-neon/10 text-neon border border-neon/30'
                : 'text-slate-600 hover:text-slate-300'
            }`}
          >
            <Icon size={24} aria-hidden="true" />
            <span className="mono text-[8px] font-black uppercase tracking-widest">
              {t(item.labelKey)}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
