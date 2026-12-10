import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TH } from './th.js';

export const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'th', label: 'ไทย' },
];
const KEY = 'sushi.lang';
const DICTIONARIES = { th: TH };

function initialLanguage() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'th') return saved;
  } catch {
    // Storage blocked: fall back to the device language.
  }
  return globalThis.navigator?.language?.startsWith('th') ? 'th' : 'en';
}

// t('Hi {name}', { name: 'Noi' }) → "สวัสดี Noi" in Thai. Missing words fall back to English.
export function translate(lang, text, vars = {}) {
  const template = DICTIONARIES[lang]?.[text] ?? text;
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}

const LanguageContext = createContext({ lang: 'en', setLang: () => {}, t: (text) => text });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Not remembered, still switched for now.
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang, t: (text, vars) => translate(lang, text, vars) }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
