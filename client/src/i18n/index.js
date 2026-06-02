import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import { guessLangFromTimezone, normalizeLang, SUPPORTED_LANGS } from './languages.js'
import { resources } from './resources.js'

export const I18N_STORAGE_KEY = 'tripgo_lang'

function initialLanguage() {
  const stored = localStorage.getItem(I18N_STORAGE_KEY)
  if (stored) return normalizeLang(stored)
  const nav = normalizeLang(navigator.language)
  if (SUPPORTED_LANGS.includes(nav)) return nav
  const tz = guessLangFromTimezone()
  if (tz) return tz
  return 'en'
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    ns: ['common'],
    defaultNS: 'common',
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGS,
    lng: initialLanguage(),
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: I18N_STORAGE_KEY,
      caches: ['localStorage'],
    },
  })

export function applyDocumentDirection(lng) {
  const lang = normalizeLang(lng)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = lang
  document.documentElement.dir = dir
  document.body.classList.toggle('rtl', dir === 'rtl')
}

applyDocumentDirection(i18n.language)

i18n.on('languageChanged', (lng) => {
  localStorage.setItem(I18N_STORAGE_KEY, normalizeLang(lng))
  applyDocumentDirection(lng)
})

export default i18n

