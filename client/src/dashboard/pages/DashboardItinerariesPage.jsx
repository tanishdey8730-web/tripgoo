import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function DashboardItinerariesPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/ai/itineraries/me')
      setItems(res.itineraries || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load itineraries')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function remove(id) {
    if (!confirm('Delete this itinerary?')) return
    try {
      const res = await api.del(`/ai/itineraries/me/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      setItems((prev) => prev.filter((x) => x._id !== id))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Saved Itineraries
          </h2>
          <div className="muted">Your AI-generated plans saved to TripGo.</div>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <div className="card" style={{ marginTop: 12 }}>
          {items.length === 0 ? (
            <div className="muted">No saved itineraries yet. Use the AI Planner to generate and save one.</div>
          ) : (
            <div className="booking-list">
              {items.map((it) => (
                <div key={it._id} className="booking-row" style={{ alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900 }}>{it.title}</div>
                    <div className="muted" style={{ fontSize: 13 }}>
                      {it.destination} · {it.days} day(s) · {it.travelers} traveler(s)
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                      {new Date(it.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="row">
                    <button
                      className="btn btn-ghost"
                      onClick={() => {
                        navigator.clipboard?.writeText(JSON.stringify(it.plan, null, 2))
                        toast.success('Copied plan JSON')
                      }}
                    >
                      Copy JSON
                    </button>
                    <button className="btn btn-ghost" onClick={() => remove(it._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

