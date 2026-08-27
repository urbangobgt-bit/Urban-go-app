import { createContext, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';

const I18nContext = createContext();

export const I18nProvider = ({ children }) => {
  const { t, i18n: i18nInstance } = useTranslation();
  
  const value = {
    lang: i18nInstance.language,
    setLang: (newLang) => i18nInstance.changeLanguage(newLang),
    t: (key, defaultValue) => {
      const translated = t(key, defaultValue);
      if (translated === key) {
         return i18nInstance.getResource('es', 'translation', key) || defaultValue || key;
      }
      return translated;
    }
  };

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    const { t, i18n: i18nInstance } = useTranslation();
    return {
      lang: i18nInstance.language,
      setLang: (newLang) => i18nInstance.changeLanguage(newLang),
      t: (key, defaultValue) => {
         const translated = t(key, defaultValue);
         if (translated === key) {
            return i18nInstance.getResource('es', 'translation', key) || defaultValue || key;
         }
         return translated;
      }
    };
  }
  return context;
};

export { useTranslation };

