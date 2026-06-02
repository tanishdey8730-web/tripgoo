import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api.js'

function statusLabel(s) {
  return (s || '').toString().toUpperCase()
}

export function BookingDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [tab, setTab] = useState('upcoming')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/bookings/me')
      setBookings(res.bookings || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const groups = useMemo(() => {
    const now = Date.now()
    const upcoming = []
    const completed = []
    const cancelled = []
    const history = [...bookings]

    for (const b of bookings) {
      if (b.bookingStatus === 'cancelled') cancelled.push(b)
      else if (b.bookingStatus === 'completed') completed.push(b)
      else {
        const ci = new Date(b.checkIn).getTime()
        const co = new Date(b.checkOut).getTime()
        if (co < now) completed.push(b)
        else if (ci >= now || co >= now) upcoming.push(b)
        else upcoming.push(b)
      }
    }
    return { upcoming, completed, cancelled, history }
  }, [bookings])

  const active = groups[tab] || groups.history

  return (
    <main className="page">
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="h2" style={{ margin: 0 }}>
            My Bookings
          </h2>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <button className={`chip ${tab === 'upcoming' ? 'chip-on' : ''}`} onClick={() => setTab('upcoming')}>
            Upcoming ({groups.upcoming.length})
          </button>
          <button className={`chip ${tab === 'completed' ? 'chip-on' : ''}`} onClick={() => setTab('completed')}>
            Completed ({groups.completed.length})
          </button>
          <button className={`chip ${tab === 'cancelled' ? 'chip-on' : ''}`} onClick={() => setTab('cancelled')}>
            Cancelled ({groups.cancelled.length})
          </button>
          <button className={`chip ${tab === 'history' ? 'chip-on' : ''}`} onClick={() => setTab('history')}>
            History ({groups.history.length})
          </button>
        </div>

        {loading && <div className="muted" style={{ marginTop: 12 }}>Loading…</div>}
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

        {!loading && !error && active.length === 0 && (
          <div className="muted" style={{ marginTop: 18 }}>
            No bookings in this section. <Link to="/hotels" style={{ textDecoration: 'underline' }}>Browse hotels</Link>.
          </div>
        )}

        <div className="booking-list" style={{ marginTop: 12 }}>
          {active.map((b) => (
            <Link key={b.bookingId} to={`/bookings/${b.bookingId}`} className="booking-row">
              <div>
                <div style={{ fontWeight: 900 }}>{b.hotelSnapshot?.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {b.hotelSnapshot?.location} · {b.roomType} · {b.guests} guest(s)
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                  {new Date(b.checkIn).toDateString()} → {new Date(b.checkOut).toDateString()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="badge">{statusLabel(b.bookingStatus)}</div>
                <div style={{ fontWeight: 900, marginTop: 8 }}>₹{Number(b.totalPrice || 0).toLocaleString()}</div>
                <div className="muted" style={{ fontSize: 12 }}>{b.bookingId}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}

