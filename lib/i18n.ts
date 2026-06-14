import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    common: require('../public/locales/en/common.json'),
  },
  pl: {
    common: require('../public/locales/pl/common.json'),
  },
  tr: {
    common: require('../public/locales/tr/common.json'),
  },
};

i18n
  .use(initReactI18next) // Passes i18n down to react-i18next
  .init({
    resources,
    lng: 'pl', // Default language
    fallbackLng: 'pl',
    interpolation: {
      escapeValue: false, // React already does escaping
    },
  });

export default i18n;
