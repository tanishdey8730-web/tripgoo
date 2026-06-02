export const SUPPORTED_LANGS = /** @type {const} */ ([
  'en',
  'hi',
  'bn',
  'es',
  'fr',
  'de',
  'ar',
  'ja',
])

export const LANG_META = {
  en: { label: 'English', nativeLabel: 'English', flag: '🇺🇸', dir: 'ltr' },
  hi: { label: 'Hindi', nativeLabel: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
  bn: { label: 'Bengali', nativeLabel: 'বাংলা', flag: '🇧🇩', dir: 'ltr' },
  es: { label: 'Spanish', nativeLabel: 'Español', flag: '🇪🇸', dir: 'ltr' },
  fr: { label: 'French', nativeLabel: 'Français', flag: '🇫🇷', dir: 'ltr' },
  de: { label: 'German', nativeLabel: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  ja: { label: 'Japanese', nativeLabel: '日本語', flag: '🇯🇵', dir: 'ltr' },
}

export function normalizeLang(input) {
  const raw = String(input || '').trim().toLowerCase()
  if (!raw) return 'en'
  const base = raw.split('-')[0]
  return SUPPORTED_LANGS.includes(base) ? base : 'en'
}

export function guessLangFromTimezone() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  if (tz.startsWith('Asia/Kolkata') || tz.startsWith('Asia/Calcutta')) return 'hi'
  if (tz.startsWith('Asia/Dhaka') || tz.startsWith('Asia/Kolkata')) return 'bn'
  if (tz.startsWith('Europe/Madrid')) return 'es'
  if (tz.startsWith('Europe/Paris')) return 'fr'
  if (tz.startsWith('Europe/Berlin')) return 'de'
  if (tz.startsWith('Asia/Tokyo')) return 'ja'
  if (tz.startsWith('Asia/Riyadh') || tz.startsWith('Asia/Dubai') || tz.startsWith('Africa/Cairo')) return 'ar'
  return null
}

