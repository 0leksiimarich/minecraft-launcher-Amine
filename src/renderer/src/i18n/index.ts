import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en'
import uk from './locales/uk'

void i18n.use(initReactI18next).init({
  resources: {
    uk: { translation: uk },
    en: { translation: en },
  },
  lng: 'uk',
  fallbackLng: 'en',
  supportedLngs: ['uk', 'en'],
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
})

export default i18n
