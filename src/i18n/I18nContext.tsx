import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Language } from '@/types';
import { translations as dict, t as translate } from '@/i18n/translations';

interface I18nContextValue {
  lang: Language;
  dir: 'rtl' | 'ltr';
  toggleLang: () => void;
  setLang: (l: Language) => void;
  t: (key: { ar: string; en: string }) => string;
  tr: typeof dict;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>('ar');

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir,
      toggleLang: () => setLang((p) => (p === 'ar' ? 'en' : 'ar')),
      setLang,
      t: (key) => translate(key, lang),
      tr: dict,
    }),
    [lang, dir],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
