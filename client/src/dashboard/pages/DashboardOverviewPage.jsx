import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../utils/api.js'

export function DashboardOverviewPage() {
  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/dashboard/overview')
        if (!alive) return
        setOverview(res.overview)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load overview')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Overview
          </h2>
          <div className="muted">Your TripGo account at a glance.</div>
        </div>
        <Link className="btn btn-ghost" to="/hotels">
          Book a hotel
        </Link>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {overview && (
        <div className="dash-grid">
          <div className="dash-stat">
            <div className="muted">Total bookings</div>
            <div className="dash-num">{overview.totalBookings}</div>
          </div>
          <div className="dash-stat">
            <div className="muted">Upcoming trips</div>
            <div className="dash-num">{overview.upcomingTrips}</div>
          </div>
          <div className="dash-stat">
            <div className="muted">Total spent</div>
            <div className="dash-num">₹{Number(overview.totalSpent || 0).toLocaleString()}</div>
          </div>
          <div className="dash-stat">
            <div className="muted">Favorite hotels</div>
            <div className="dash-num">{overview.favoriteHotels}</div>
          </div>
          <div className="dash-stat">
            <div className="muted">Saved trips</div>
            <div className="dash-num">{overview.savedTrips}</div>
          </div>
          <div className="dash-stat">
            <div className="muted">Unread notifications</div>
            <div className="dash-num">{overview.unreadNotifications}</div>
          </div>
        </div>
      )}

      <div className="dash-actions">
        <Link className="card dash-link" to="/dashboard/bookings">
          <b>My bookings</b>
          <div className="muted">Upcoming, completed, cancelled + history</div>
        </Link>
        <Link className="card dash-link" to="/dashboard/favorites">
          <b>Favorites</b>
          <div className="muted">Saved hotels and trips</div>
        </Link>
        <Link className="card dash-link" to="/dashboard/payments">
          <b>Payment history</b>
          <div className="muted">All recorded payments</div>
        </Link>
      </div>
    </div>
  )
}

