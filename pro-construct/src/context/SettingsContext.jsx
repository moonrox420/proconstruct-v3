/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { createTranslator } from '@/lib/i18n';
import { DEFAULT_UNIT_COSTS, mergeCosts } from '@/lib/pricing';

const SettingsContext = createContext(null);

const STORAGE = {
  lang: 'pc-lang',
  company: 'pc-company',
  theme: 'pc-theme',
  costs: 'pc-costs',
};

const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode) — non-fatal */
  }
};

const readCosts = () => {
  try {
    const raw = localStorage.getItem(STORAGE.costs);
    return raw ? mergeCosts(JSON.parse(raw)) : { ...DEFAULT_UNIT_COSTS };
  } catch {
    return { ...DEFAULT_UNIT_COSTS };
  }
};

export function SettingsProvider({ children }) {
  const [lang, setLangState] = useState(() => read(STORAGE.lang, 'en'));
  const [company, setCompanyState] = useState(() => read(STORAGE.company, 'CONSTRUCT-HQ'));
  const [themeBlend, setThemeBlendState] = useState(() => read(STORAGE.theme, '0'));
  const [unitCosts, setUnitCostsState] = useState(readCosts);

  const setLang = useCallback((value) => {
    setLangState(value);
    write(STORAGE.lang, value);
  }, []);

  const setCompany = useCallback((value) => {
    const next = value.toUpperCase();
    setCompanyState(next);
    write(STORAGE.company, next);
  }, []);

  const setThemeBlend = useCallback((value) => {
    setThemeBlendState(String(value));
    write(STORAGE.theme, String(value));
  }, []);

  const setUnitCost = useCallback((unit, value) => {
    setUnitCostsState((prev) => {
      const next = { ...prev, [unit]: Number(value) || 0 };
      write(STORAGE.costs, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetCosts = useCallback(() => {
    const next = { ...DEFAULT_UNIT_COSTS };
    setUnitCostsState(next);
    write(STORAGE.costs, JSON.stringify(next));
  }, []);

  // Apply the HUD "blend" (dark -> light) as a CSS variable on :root.
  useEffect(() => {
    document.documentElement.style.setProperty('--theme-blend', `${themeBlend}%`);
  }, [themeBlend]);

  const t = useMemo(() => createTranslator(lang), [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      company,
      setCompany,
      themeBlend,
      setThemeBlend,
      unitCosts,
      setUnitCost,
      resetCosts,
      t,
    }),
    [
      lang,
      setLang,
      company,
      setCompany,
      themeBlend,
      setThemeBlend,
      unitCosts,
      setUnitCost,
      resetCosts,
      t,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
