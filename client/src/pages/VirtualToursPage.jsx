import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api.js'
import { useTranslation } from 'react-i18next'

export function VirtualToursPage() {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)
  const [tours, setTours] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  async function load(query) {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/vx/tours${query ? `?q=${encodeURIComponent(query)}` : ''}`)
      setTours(res.tours || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load tours')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load('')
  }, [])

  return (
    <main className="page">
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="h2" style={{ margin: 0 }}>
            {t('tours.title')}
          </h2>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault()
              load(q)
            }}
          >
            <input
              className="input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('tours.searchPlaceholder')}
            />
            <button className="btn btn-ghost" type="submit" disabled={loading}>
              Search
            </button>
          </form>
        </div>

        {loading && (
          <div className="muted" style={{ marginTop: 12 }}>
            {t('common.loading')}
          </div>
        )}
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

        <div className="hotel-grid" style={{ marginTop: 14 }}>
          {tours.map((t) => (
            <Link key={t._id} to={`/tours/${t._id}`} className="hotel-card">
              <div className="hotel-img" style={{ backgroundImage: `url(${t.thumbnail || t.areas?.[0]?.thumbnailUrl || ''})` }} />
              <div style={{ padding: 12 }}>
                <div style={{ fontWeight: 900 }}>{t.title}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {t.destination} · {t.category}
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                  {t.areas?.length || 0} areas
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}

