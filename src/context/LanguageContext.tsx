import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loadAppPreferences,
  saveAppPreferences,
  APP_PREFERENCES_CHANGE_EVENT,
  StoredAppPreferences,
} from '../utils/appPreferences';

export type SupportedLanguage = 'ta' | 'en' | 'sa' | 'te' | 'kn' | 'ml' | 'mr' | 'bn';

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'sa', label: 'Sanskrit (संस्कृतम्)', nativeName: 'संस्कृतम्' },
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'ta', label: 'Tamil (தமிழ்)', nativeName: 'தமிழ்' },
  { code: 'te', label: 'Telugu (తెలుగు)', nativeName: 'తెలుగు' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam (മലയാളം)', nativeName: 'മലയാളം' },
  { code: 'mr', label: 'Marathi (मराठी)', nativeName: 'मराठी' },
  { code: 'bn', label: 'Bengali (বাংলা)', nativeName: 'বাংলা' },
];

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  showNazhigai: boolean;
  setShowNazhigai: (show: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ta',
  setLanguage: () => {},
  showNazhigai: true,
  setShowNazhigai: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => loadAppPreferences().language);
  const [showNazhigai, setShowNazhigaiState] = useState<boolean>(() => loadAppPreferences().showNazhigai);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    saveAppPreferences({ language: lang });
  }, []);

  const setShowNazhigai = useCallback((show: boolean) => {
    setShowNazhigaiState(show);
    saveAppPreferences({ showNazhigai: show });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPrefsChanged = (event: Event) => {
      const detail = (event as CustomEvent<StoredAppPreferences>).detail;
      if (!detail) return;
      if (detail.language) {
        setLanguageState((prev) => (prev === detail.language ? prev : detail.language));
      }
      if (typeof detail.showNazhigai === 'boolean') {
        setShowNazhigaiState((prev) => (prev === detail.showNazhigai ? prev : detail.showNazhigai));
      }
    };
    window.addEventListener(APP_PREFERENCES_CHANGE_EVENT, onPrefsChanged);
    return () => {
      window.removeEventListener(APP_PREFERENCES_CHANGE_EVENT, onPrefsChanged);
    };
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, showNazhigai, setShowNazhigai }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
