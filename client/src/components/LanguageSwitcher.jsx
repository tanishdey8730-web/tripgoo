import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n/index.js'
import { I18N_STORAGE_KEY } from '../i18n/index.js'
import { LANG_META, SUPPORTED_LANGS, normalizeLang } from '../i18n/languages.js'
import { useAuth } from '../state/AuthContext.jsx'
import { api } from '../utils/api.js'

function stripLeadingLocale(pathname) {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length && SUPPORTED_LANGS.includes(parts[0])) return `/${parts.slice(1).join('/')}`
  return pathname
}

export function LanguageSwitcher() {
  const { t } = useTranslation()
  const { lng } = useParams()
  const current = normalizeLang(lng || i18n.language)
  const meta = LANG_META[current]
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return SUPPORTED_LANGS.filter((l) => {
      if (!needle) return true
      const m = LANG_META[l]
      return `${m.label} ${m.nativeLabel} ${l}`.toLowerCase().includes(needle)
    })
  }, [q])

  async function setLanguage(next) {
    const lang = normalizeLang(next)
    localStorage.setItem(I18N_STORAGE_KEY, lang)
    await i18n.changeLanguage(lang)
    if (isAuthenticated) {
      try {
        await api.put('/settings/me', { language: lang })
      } catch {
        // ignore: localStorage still keeps preference
      }
    }

    const basePath = stripLeadingLocale(location.pathname)
    navigate(`/${lang}${basePath}${location.search}${location.hash}`, { replace: true })
    setOpen(false)
  }

  return (
    <div className="lang">
      <button className="btn btn-ghost lang-btn" type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox">
        <span className="lang-flag">{meta?.flag}</span>
        <span className="lang-code">{current.toUpperCase()}</span>
      </button>

      {open && (
        <div className="lang-pop">
          <div className="lang-head">
            <div style={{ fontWeight: 900 }}>{t('lang.label')}</div>
            <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('lang.search')} />
          <div className="lang-list" role="listbox" aria-label={t('lang.label')}>
            {items.map((l) => (
              <button
                key={l}
                type="button"
                className={`lang-item ${l === current ? 'on' : ''}`}
                onClick={() => setLanguage(l)}
              >
                <span className="lang-flag">{LANG_META[l].flag}</span>
                <span style={{ fontWeight: 900 }}>{LANG_META[l].nativeLabel}</span>
                <span className="muted" style={{ marginLeft: 8 }}>
                  {LANG_META[l].label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

