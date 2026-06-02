import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api.js'

export function HotelsPage() {
  const [loading, setLoading] = useState(true)
  const [hotels, setHotels] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  async function load(query) {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/hotels${query ? `?q=${encodeURIComponent(query)}` : ''}`)
      setHotels(res.hotels || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load hotels')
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
            Hotels
          </h2>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault()
              load(q)
            }}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by city or name…"
              className="input"
            />
            <button className="btn btn-ghost" type="submit" disabled={loading}>
              Search
            </button>
          </form>
        </div>

        {loading && <div className="muted" style={{ marginTop: 12 }}>Loading…</div>}
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

        <div className="hotel-grid" style={{ marginTop: 14 }}>
          {hotels.map((h) => (
            <Link key={h._id} to={`/hotels/${h._id}`} className="hotel-card">
              <div
                className="hotel-img"
                style={{ backgroundImage: `url(${h.image || ''})` }}
              />
              <div style={{ padding: 12 }}>
                <div style={{ fontWeight: 900 }}>{h.name}</div>
                <div className="muted" style={{ fontSize: 14 }}>
                  {h.location} · {h.rating || 0}/10
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                  {h.rooms?.length || 0} room types
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}

