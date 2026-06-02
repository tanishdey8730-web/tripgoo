import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { api } from '../../utils/api.js'

export function DashboardFavoritesPage() {
  const [loading, setLoading] = useState(true)
  const [hotels, setHotels] = useState([])
  const [trips, setTrips] = useState([])
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/favorites/me')
      setHotels(res.hotels || [])
      setTrips(res.trips || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load favorites')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function toggleHotel(id) {
    try {
      const res = await api.post(`/favorites/hotels/${encodeURIComponent(id)}/toggle`, {})
      toast.success(res.message || 'Updated')
      await load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  async function toggleTrip(id) {
    try {
      const res = await api.post(`/favorites/trips/${encodeURIComponent(id)}/toggle`, {})
      toast.success(res.message || 'Updated')
      await load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Favorites
          </h2>
          <div className="muted">Saved hotels and trips.</div>
        </div>
        <div className="row">
          <Link className="btn btn-ghost" to="/hotels">
            Browse hotels
          </Link>
        </div>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="card" style={{ marginTop: 12 }}>
            <h3 className="h2" style={{ marginBottom: 10 }}>
              Saved Hotels ({hotels.length})
            </h3>
            {hotels.length === 0 ? (
              <div className="muted">No saved hotels yet.</div>
            ) : (
              <div className="hotel-grid">
                {hotels.map((h) => (
                  <div key={h._id} className="hotel-card">
                    <div className="hotel-img" style={{ backgroundImage: `url(${h.image || ''})` }} />
                    <div style={{ padding: 12 }}>
                      <div style={{ fontWeight: 900 }}>{h.name}</div>
                      <div className="muted" style={{ fontSize: 13 }}>
                        {h.location}
                      </div>
                      <div className="row" style={{ marginTop: 10 }}>
                        <Link className="btn btn-ghost" to={`/hotels/${h._id}`}>
                          View
                        </Link>
                        <button className="btn btn-ghost" onClick={() => toggleHotel(h._id)}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <h3 className="h2" style={{ marginBottom: 10 }}>
              Saved Trips ({trips.length})
            </h3>
            {trips.length === 0 ? (
              <div className="muted">No saved trips yet.</div>
            ) : (
              <div className="hotel-grid">
                {trips.map((t) => (
                  <div key={t._id} className="hotel-card">
                    <div className="hotel-img" style={{ backgroundImage: `url(${t.image || ''})` }} />
                    <div style={{ padding: 12 }}>
                      <div style={{ fontWeight: 900 }}>{t.name}</div>
                      <div className="muted" style={{ fontSize: 13 }}>
                        {t.destination} · {t.days}D/{t.nights}N
                      </div>
                      <div style={{ fontWeight: 900, marginTop: 8 }}>
                        ₹{Number(t.pricePerPerson || 0).toLocaleString()} / person
                      </div>
                      <div className="row" style={{ marginTop: 10 }}>
                        <button className="btn btn-ghost" onClick={() => toggleTrip(t._id)}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

