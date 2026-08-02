import { NAV_ITEMS } from '@/config/nav';
import { useSettings } from '@/context/SettingsContext';

/** Bottom navigation bar for small screens (hidden on md+). */
export default function MobileNav({ active, onChange }) {
  const { t } = useSettings();

  return (
    <nav
      aria-label="Primary"
      className="md:hidden glass border-t border-slate-800/60 px-2 py-3 flex justify-around items-center"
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
            className={`flex flex-col items-center gap-1 px-2 py-1 transition-all ${
              isActive ? 'text-neon' : 'text-slate-500'
            }`}
          >
            <Icon size={22} aria-hidden="true" />
            <span className="mono text-[8px] font-black uppercase tracking-widest">
              {t(item.labelKey)}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
