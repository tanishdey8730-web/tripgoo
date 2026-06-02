import { Helmet } from 'react-helmet-async'
import { useLocation, useParams } from 'react-router-dom'
import { SUPPORTED_LANGS, normalizeLang } from '../i18n/languages.js'

function stripLeadingLocale(pathname) {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length && SUPPORTED_LANGS.includes(parts[0])) return `/${parts.slice(1).join('/')}`
  return pathname
}

export function SeoHreflang() {
  const location = useLocation()
  const { lng } = useParams()
  const current = normalizeLang(lng)
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://tripgo.com'
  const basePath = stripLeadingLocale(location.pathname)

  return (
    <Helmet>
      {SUPPORTED_LANGS.map((l) => (
        <link
          key={l}
          rel="alternate"
          hrefLang={l}
          href={`${origin}/${l}${basePath}${location.search}`}
        />
      ))}
      <link rel="alternate" hrefLang="x-default" href={`${origin}/en${basePath}${location.search}`} />
      <html lang={current} />
    </Helmet>
  )
}

