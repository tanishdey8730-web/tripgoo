import { Link, NavLink, useParams } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
import { ThemeToggle } from './ThemeToggle.jsx'
import { LanguageSwitcher } from './LanguageSwitcher.jsx'
import { useTranslation } from 'react-i18next'

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const { t } = useTranslation()
  const { lng } = useParams()
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link className="brand" to={`/${lng || 'en'}/`}>
          <span className="brand-mark">✦</span> TripGo
        </Link>
        <nav className="nav-links">
          <NavLink to={`/${lng || 'en'}/`} end>
            {t('nav.home')}
          </NavLink>
          <NavLink to={`/${lng || 'en'}/hotels`}>{t('nav.hotels')}</NavLink>
          <NavLink to={`/${lng || 'en'}/tours`}>{t('nav.tours')}</NavLink>
          <NavLink to={`/${lng || 'en'}/reels`}>{t('nav.reels')}</NavLink>
          {isAuthenticated && <NavLink to={`/${lng || 'en'}/dashboard`}>{t('nav.dashboard')}</NavLink>}
          {isAuthenticated && <NavLink to={`/${lng || 'en'}/planner`}>{t('nav.aiPlanner')}</NavLink>}
          {isAuthenticated && <NavLink to={`/${lng || 'en'}/assistant`}>{t('nav.aiAssistant')}</NavLink>}
          {isAuthenticated && user?.role === 'admin' && <NavLink to={`/${lng || 'en'}/admin`}>{t('nav.admin')}</NavLink>}
          {isAuthenticated && user?.role === 'admin' && (
            <NavLink to={`/${lng || 'en'}/admin/bookings`}>{t('nav.bookings')}</NavLink>
          )}
        </nav>
        <div className="nav-actions">
          <LanguageSwitcher />
          <ThemeToggle />
          {!isAuthenticated ? (
            <>
              <Link className="btn btn-ghost" to={`/${lng || 'en'}/login`}>
                {t('nav.signIn')}
              </Link>
              <Link className="btn" to={`/${lng || 'en'}/register`}>
                {t('nav.createAccount')}
              </Link>
            </>
          ) : (
            <>
              <span className="nav-user">{user?.name}</span>
              <button className="btn btn-ghost" onClick={logout}>
                {t('nav.logout')}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

