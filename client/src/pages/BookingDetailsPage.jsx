import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'

export function BookingDetailsPage() {
  const { bookingId } = useParams()
  const nav = useNavigate()
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [cancelReason, setCancelReason] = useState('')
  const [cancelLoading, setCancelLoading] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/bookings/me/${encodeURIComponent(bookingId)}`)
      setBooking(res.booking)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load booking')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [bookingId])

  const derived = useMemo(() => {
    if (!booking) return null
    const ci = new Date(booking.checkIn)
    const co = new Date(booking.checkOut)
    const nights = Math.ceil((co.getTime() - ci.getTime()) / 86400000)
    const per = booking.roomSnapshot?.pricePerNight || 0
    return { nights, per }
  }, [booking])

  async function onCancel() {
    if (!booking) return
    if (!cancelReason.trim()) {
      toast.error('Please provide a cancellation reason')
      return
    }
    setCancelLoading(true)
    try {
      const res = await api.post(`/bookings/me/${encodeURIComponent(booking.bookingId)}/cancel`, {
        reason: cancelReason,
      })
      toast.success(res.message || 'Cancelled')
      setBooking(res.booking)
      setCancelReason('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Cancellation failed')
    } finally {
      setCancelLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="h2" style={{ margin: 0 }}>
            Booking Details
          </h2>
          <div className="row">
            <Link className="btn btn-ghost" to="/bookings">
              Back
            </Link>
            <button className="btn btn-ghost" onClick={load} disabled={loading}>
              Refresh
            </button>
          </div>
        </div>

        {loading && <div className="muted" style={{ marginTop: 12 }}>Loading…</div>}
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

        {booking && (
          <div className="grid-2" style={{ marginTop: 14 }}>
            <section>
              <div
                className="hotel-hero"
                style={{ backgroundImage: `url(${booking.hotelSnapshot?.image || ''})` }}
              />
              <div style={{ marginTop: 12, fontWeight: 900, fontSize: 18 }}>
                {booking.hotelSnapshot?.name}
              </div>
              <div className="muted">{booking.hotelSnapshot?.location}</div>

              <div className="card" style={{ marginTop: 12, padding: 12, background: 'rgba(0,0,0,0.16)' }}>
                <div className="muted" style={{ fontSize: 12 }}>Booking summary</div>
                <div className="kv">
                  <span className="muted">Booking ID</span>
                  <b>{booking.bookingId}</b>
                </div>
                <div className="kv">
                  <span className="muted">Status</span>
                  <b>{booking.bookingStatus}</b>
                </div>
                <div className="kv">
                  <span className="muted">Payment</span>
                  <b>{booking.paymentStatus}</b>
                </div>
                <div className="kv">
                  <span className="muted">Room</span>
                  <b>{booking.roomType}</b>
                </div>
                <div className="kv">
                  <span className="muted">Guests</span>
                  <b>{booking.guests}</b>
                </div>
                <div className="kv">
                  <span className="muted">Check-in</span>
                  <b>{new Date(booking.checkIn).toDateString()}</b>
                </div>
                <div className="kv">
                  <span className="muted">Check-out</span>
                  <b>{new Date(booking.checkOut).toDateString()}</b>
                </div>
              </div>
            </section>

            <section>
              <div className="card" style={{ padding: 12, background: 'rgba(0,0,0,0.16)' }}>
                <div className="muted" style={{ fontSize: 12 }}>Payment details</div>
                <div className="kv">
                  <span className="muted">Nights</span>
                  <b>{derived?.nights ?? '—'}</b>
                </div>
                <div className="kv">
                  <span className="muted">Price/night</span>
                  <b>₹{Number(derived?.per || 0).toLocaleString()}</b>
                </div>
                <div className="kv">
                  <span className="muted">Total</span>
                  <b>₹{Number(booking.totalPrice || 0).toLocaleString()}</b>
                </div>
                <div className="kv">
                  <span className="muted">Refund status</span>
                  <b>{booking.refundStatus}</b>
                </div>
                {booking.paymentStatus !== 'paid' && booking.bookingStatus !== 'cancelled' && (
                  <button
                    className="btn full"
                    style={{ marginTop: 10 }}
                    onClick={async () => {
                      try {
                        const res = await api.post(
                          `/payments/me/bookings/${encodeURIComponent(booking.bookingId)}/pay`,
                          {},
                        )
                        toast.success(res.message || 'Payment recorded')
                        await load()
                      } catch (e) {
                        toast.error(e.response?.data?.message || 'Payment failed')
                      }
                    }}
                  >
                    Pay now (mock)
                  </button>
                )}
              </div>

              {booking.bookingStatus !== 'cancelled' && booking.bookingStatus !== 'completed' && (
                <div className="card" style={{ marginTop: 12, padding: 12, background: 'rgba(0,0,0,0.16)' }}>
                  <div className="muted" style={{ fontSize: 12 }}>Cancel booking</div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
                    Provide a reason. Refund status will be requested automatically if payment is marked as paid.
                  </div>
                  <textarea
                    className="input"
                    rows={3}
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Cancellation reason…"
                    style={{ marginTop: 10, width: '100%', resize: 'vertical' }}
                  />
                  <button className="btn full" style={{ marginTop: 10 }} onClick={onCancel} disabled={cancelLoading}>
                    {cancelLoading ? 'Cancelling…' : 'Cancel booking'}
                  </button>
                </div>
              )}

              {booking.bookingStatus === 'cancelled' && (
                <div className="alert alert-success" style={{ marginTop: 12 }}>
                  Cancelled{booking.cancelledAt ? ` at ${new Date(booking.cancelledAt).toLocaleString()}` : ''}.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}

