'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { Language, ThemePreference } from '@/content/types';
import { dictionaries } from '@/locales';

const LANGUAGE_KEY = 'wc-language';
const THEME_KEY = 'wc-lighting';

interface SiteContextValue {
  language: Language;
  setLanguage: (value: Language) => void;
  toggleLanguage: () => void;
  theme: ThemePreference;
  setTheme: (value: ThemePreference) => void;
  cycleTheme: () => void;
  t: (typeof dictionaries)[Language];
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProviders({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('zh');
  const [theme, setThemeState] = useState<ThemePreference>('light');

  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
      if (savedLanguage === 'zh' || savedLanguage === 'en')
        setLanguageState(savedLanguage);
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light')
        setThemeState(savedTheme);
    } catch {
      /* Keep the default when storage is disabled. */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }, [language]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const resolved =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      document.documentElement.classList.toggle('dark', resolved === 'dark');
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [theme]);

  const setLanguage = (value: Language) => {
    setLanguageState(value);
    try {
      localStorage.setItem(LANGUAGE_KEY, value);
    } catch {
      /* The in-memory setting still works. */
    }
  };
  const setTheme = (value: ThemePreference) => {
    setThemeState(value);
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      /* The in-memory setting still works. */
    }
  };
  const cycleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  const value = {
    language,
    setLanguage,
    toggleLanguage: () => setLanguage(language === 'zh' ? 'en' : 'zh'),
    theme,
    setTheme,
    cycleTheme,
    t: dictionaries[language],
  };
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('useSite must be used within SiteProviders');
  return context;
}
