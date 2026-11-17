import React, { createContext, useContext, useState } from 'react';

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
  showNazhigai: false,
  setShowNazhigai: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default is Tamil (so default display is English + Tamil)
  const [language, setLanguage] = useState<SupportedLanguage>('ta');
  const [showNazhigai, setShowNazhigai] = useState<boolean>(false);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, showNazhigai, setShowNazhigai }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
