import { createContext, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import translations from './translations.json';

const I18nContext = createContext();

export const cleanTechnicalKey = (key) => {
  if (!key || typeof key !== 'string') return '';

  // Direct station location map
  const locMap = {
    st_loc_bosa: 'Sector Bosa / Kennedy',
    st_loc_kennedy: 'Sector Kennedy',
    st_loc_puente: 'Sector Puente Aranda',
    st_loc_martires: 'Sector Los Mártires',
    st_loc_santafe: 'Sector Santa Fe',
    st_loc_teusaquillo: 'Sector Teusaquillo',
    st_loc_chapinero: 'Sector Chapinero',
    st_loc_barrios: 'Sector Barrios Unidos'
  };
  if (locMap[key]) return locMap[key];

  // Direct station description fallback map
  const descMap = {
    st_desc_1: 'Centro de ensamble y pruebas de trenes CRRC. Primer tren rodando en pruebas técnicas.',
    st_desc_2: 'Estación de alto flujo en Kennedy y conexión modal rápida con sistema TransMilenio.',
    st_desc_3: 'Intersección estratégica con Avenida Boyacá y corredor occidental de alta afluencia.',
    st_desc_4: 'Corredor de las Américas con enlace multimodal y paraderos zonales SITP.',
    st_desc_5: 'Eje neurálgico de Kennedy con obras de pilotes prefabricados e infraestructura peatonal.',
    st_desc_6: 'Confluencia con la Troncal NQS. Piloteadoras activas y cimentación profunda.',
    st_desc_7: 'La Av. Primero de Mayo presenta cierres parciales programados por la megaobra.',
    st_desc_8: 'Zona industrial de Puente Aranda con cimentación y vigas en U avanzadas.',
    st_desc_9: 'Sector Ferrocarril del Sur. Excavación de columnas e hincado de pilotes.',
    st_desc_10: 'Inicio del corredor central de la Caracas sur con desvíos operacionales.',
    st_desc_11: 'Obras de cimentación profunda. Cierres viales activos y traslado de redes.',
    st_desc_12: 'Intervención integral y desmonte de estación. Impacto comercial y vial coordinado.',
    st_desc_13: 'Demolición y ejecución de pilotes profundos completada para el viaducto.',
    st_desc_14: 'Avenida Caracas con frentes activos en zona universitaria y hospitalaria.',
    st_desc_15: 'Sector Chapinero central con desvíos y paso vehicular a carril único.',
    st_desc_16: 'Intercambiador norte al 93%. Demolición completada e izaje de vigas.'
  };
  if (descMap[key]) return descMap[key];

  // Generic technical key cleanup (e.g. st_loc_puente -> Puente)
  if (key.startsWith('st_loc_') || key.startsWith('st_desc_') || key.startsWith('st_') || key.startsWith('map_')) {
    const raw = key.replace(/^(st_loc_|st_desc_|st_|map_)/, '').replace(/_/g, ' ');
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  return key.replace(/_/g, ' ');
};

export const resolveTranslation = (i18nInstance, tFunc, key, defaultValue) => {
  if (!key) return defaultValue || '';
  if (typeof key !== 'string') return key;

  const currentLang = (i18nInstance.language || 'es').toLowerCase();
  
  // Try i18next direct translation
  const translated = tFunc(key, defaultValue);
  if (translated && translated !== key) {
    return translated;
  }

  // Try direct lookup in translations.json
  const upperLang = currentLang.toUpperCase();
  const lowerLang = currentLang.toLowerCase();

  const found = 
    translations[upperLang]?.[key] || 
    translations[lowerLang]?.[key] || 
    translations['ES']?.[key] || 
    translations['es']?.[key];

  if (found) return found;

  // Try i18n resources
  const resourceFound = 
    i18nInstance.getResource(currentLang, 'translation', key) ||
    i18nInstance.getResource('es', 'translation', key) ||
    i18nInstance.getResource('ES', 'translation', key);

  if (resourceFound) return resourceFound;

  // Fallback to provided defaultValue if distinct from key
  if (defaultValue && defaultValue !== key) return defaultValue;

  // Clean technical key format as ultimate safety net
  return cleanTechnicalKey(key);
};

export const I18nProvider = ({ children }) => {
  const { t: tFunc, i18n: i18nInstance } = useTranslation();
  
  const value = {
    lang: i18nInstance.language,
    setLang: (newLang) => i18nInstance.changeLanguage(newLang),
    t: (key, defaultValue) => resolveTranslation(i18nInstance, tFunc, key, defaultValue)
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
    const { t: tFunc, i18n: i18nInstance } = useTranslation();
    return {
      lang: i18nInstance.language,
      setLang: (newLang) => i18nInstance.changeLanguage(newLang),
      t: (key, defaultValue) => resolveTranslation(i18nInstance, tFunc, key, defaultValue)
    };
  }
  return context;
};

export { useTranslation };


