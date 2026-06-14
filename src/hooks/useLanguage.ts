"use client";
import { useState, useEffect } from 'react';
import { Lang, UI_TEXT, QUESTIONS_DICT } from '@/lib/translations';

export function useLanguage() {
  const [lang, setLangState] = useState<Lang>('ru');

  useEffect(() => {
    const saved = localStorage.getItem('appLang') as Lang;
    if (saved && (saved === 'ru' || saved === 'en' || saved === 'ka')) {
      setLangState(saved);
    }
    
    const handleStorage = () => {
      const current = localStorage.getItem('appLang') as Lang;
      if (current) setLangState(current);
    };
    window.addEventListener('languageChange', handleStorage);
    return () => window.removeEventListener('languageChange', handleStorage);
  }, []);

  const setLang = (newLang: Lang) => {
    localStorage.setItem('appLang', newLang);
    setLangState(newLang);
    window.dispatchEvent(new Event('languageChange'));
  };

  return { 
    lang, 
    setLang, 
    t: UI_TEXT[lang], 
    q: QUESTIONS_DICT[lang] 
  };
}
