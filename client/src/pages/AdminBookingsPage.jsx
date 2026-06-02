import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'

const STATUSES = ['', 'pending', 'confirmed', 'completed', 'cancelled']
const PAYMENTS = ['unpaid', 'paid', 'refunded']
const REFUNDS = ['none', 'requested', 'processing', 'refunded', 'rejected']

export function AdminBookingsPage() {
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const qs = new URLSearchParams()
      if (q.trim()) qs.set('q', q.trim())
      if (status) qs.set('status', status)
      const res = await api.get(`/bookings/admin${qs.toString() ? `?${qs.toString()}` : ''}`)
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

  const stats = useMemo(() => {
    const by = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 }
    for (const b of bookings) by[b.bookingStatus] = (by[b.bookingStatus] || 0) + 1
    return by
  }, [bookings])

  async function update(bookingId, patch) {
    try {
      const res = await api.put(`/bookings/admin/${encodeURIComponent(bookingId)}`, patch)
      setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? res.booking : b)))
      toast.success('Updated')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed')
    }
  }

  return (
    <main className="page">
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="h2" style={{ margin: 0 }}>
            Admin · Bookings
          </h2>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>

        <div className="row" style={{ marginTop: 12, alignItems: 'center' }}>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookingId / hotel / location…" />
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s || 'all'} value={s}>
                {s ? s : 'All statuses'}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            Apply
          </button>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <span className="badge">PENDING {stats.pending}</span>
          <span className="badge">CONFIRMED {stats.confirmed}</span>
          <span className="badge">COMPLETED {stats.completed}</span>
          <span className="badge">CANCELLED {stats.cancelled}</span>
        </div>

        {loading && <div className="muted" style={{ marginTop: 12 }}>Loading…</div>}
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

        {!loading && !error && (
          <div style={{ overflowX: 'auto', marginTop: 12 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Hotel</th>
                  <th>Dates</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Refund</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.bookingId}>
                    <td style={{ fontWeight: 900 }}>{b.bookingId}</td>
                    <td>
                      <div style={{ fontWeight: 800 }}>{b.hotelSnapshot?.name}</div>
                      <div className="muted" style={{ fontSize: 12 }}>{b.hotelSnapshot?.location}</div>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}
                    </td>
                    <td>{b.guests}</td>
                    <td style={{ fontWeight: 900 }}>₹{Number(b.totalPrice || 0).toLocaleString()}</td>
                    <td>
                      <select
                        className="input"
                        value={b.bookingStatus}
                        onChange={(e) => update(b.bookingId, { bookingStatus: e.target.value })}
                      >
                        {STATUSES.filter(Boolean).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        className="input"
                        value={b.paymentStatus}
                        onChange={(e) => update(b.bookingId, { paymentStatus: e.target.value })}
                      >
                        {PAYMENTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        className="input"
                        value={b.refundStatus}
                        onChange={(e) => update(b.bookingId, { refundStatus: e.target.value })}
                      >
                        {REFUNDS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost"
                        onClick={async () => {
                          if (!confirm(`Delete booking ${b.bookingId}?`)) return
                          try {
                            await api.del(`/bookings/admin/${encodeURIComponent(b.bookingId)}`)
                            setBookings((prev) => prev.filter((x) => x.bookingId !== b.bookingId))
                            toast.success('Deleted')
                          } catch (e) {
                            toast.error(e.response?.data?.message || 'Delete failed')
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}

