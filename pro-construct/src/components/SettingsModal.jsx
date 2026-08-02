import { useRef } from 'react';
import { X, LogOut, RotateCcw } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { LANGUAGES } from '@/lib/i18n';
import { logout } from '@/lib/auth';

export default function SettingsModal({ open, onClose }) {
  const {
    company,
    setCompany,
    lang,
    setLang,
    themeBlend,
    setThemeBlend,
    unitCosts,
    setUnitCost,
    resetCosts,
    t,
  } = useSettings();

  const panelRef = useRef(null);
  useFocusTrap(panelRef, open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[3000] flex items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t('settings.title')}
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div
        ref={panelRef}
        className="glass max-w-md w-full rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-7 border-b border-white/10 flex justify-between items-center shrink-0">
          <h3 className="text-lg font-black text-white uppercase tracking-widest">
            {t('settings.title')}
          </h3>
          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className="text-slate-500 hover:text-white"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="p-7 space-y-7 overflow-y-auto custom-scrollbar">
          <div>
            <label
              htmlFor="settings-company"
              className="mono text-[9px] font-black text-neon uppercase mb-3 block tracking-widest"
            >
              {t('settings.company')}
            </label>
            <input
              id="settings-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-neon font-bold outline-none focus:border-neon"
            />
          </div>

          <div>
            <span className="mono text-[9px] font-black text-neon uppercase mb-3 block tracking-widest">
              {t('settings.language')}
            </span>
            <div className="grid grid-cols-2 gap-3">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  aria-pressed={lang === l.code}
                  className={`p-3 border-2 rounded-2xl text-xs font-bold uppercase transition-all ${
                    lang === l.code
                      ? 'border-neon bg-neon/10 text-neon'
                      : 'border-white/10 text-slate-400 hover:border-white/30'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="mono text-[9px] font-black text-neon uppercase tracking-widest">
                {t('settings.costs')}
              </span>
              <button
                onClick={resetCosts}
                className="mono text-[9px] font-bold uppercase text-slate-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw size={12} aria-hidden="true" /> {t('settings.reset')}
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mb-3">{t('settings.costsHint')}</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(unitCosts).map(([unit, value]) => (
                <label
                  key={unit}
                  className="flex items-center gap-2 bg-slate-900 border border-white/10 rounded-xl px-3 py-2"
                >
                  <span className="mono text-[10px] font-black text-slate-400 w-12 shrink-0">
                    {unit}
                  </span>
                  <span className="text-slate-500 text-xs">$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    value={value}
                    onChange={(e) => setUnitCost(unit, e.target.value)}
                    aria-label={`Unit cost for ${unit}`}
                    className="w-full bg-transparent text-white text-sm font-bold outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-theme"
              className="mono text-[9px] font-black text-neon uppercase mb-3 block tracking-widest"
            >
              {t('settings.theme')}
            </label>
            <input
              id="settings-theme"
              type="range"
              min="0"
              max="100"
              value={themeBlend}
              onChange={(e) => setThemeBlend(e.target.value)}
              className="w-full"
            />
            <p className="text-[10px] text-slate-500 mt-2">{t('settings.themeHint')}</p>
          </div>

          <button
            onClick={() => logout()}
            className="w-full bg-red-500/10 border border-red-500/30 py-4 rounded-2xl text-red-400 font-bold uppercase text-xs flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all"
          >
            <LogOut size={16} aria-hidden="true" /> {t('common.logout')}
          </button>
        </div>
      </div>
    </div>
  );
}
