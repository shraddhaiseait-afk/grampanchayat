import React, { createContext, useContext, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('gramconnect_lang') || 'en');

  const toggleLanguage = (nextLang) => {
    const target = nextLang || (lang === 'en' ? 'kn' : 'en');
    setLang(target);
    localStorage.setItem('gramconnect_lang', target);
  };

  const t = (path, fallback) => {
    const parts = path.split('.');
    let cur = translations[lang] || translations.en;
    for (const part of parts) {
      if (cur && cur[part] !== undefined) {
        cur = cur[part];
      } else {
        // Fallback to English
        let enCur = translations.en;
        for (const p of parts) {
          enCur = enCur?.[p];
        }
        return enCur || fallback || path;
      }
    }
    return cur;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang: toggleLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
