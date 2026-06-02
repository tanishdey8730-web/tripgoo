import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'
import { useAuth } from '../state/AuthContext.jsx'
import { Stars } from '../components/Stars.jsx'
import { ImageSlider } from '../components/ImageSlider.jsx'
import { Helmet } from 'react-helmet-async'
import { GoogleHotelMap } from '../components/GoogleHotelMap.jsx'

function toISODateInput(d) {
  const x = new Date(d)
  return x.toISOString().slice(0, 10)
}

function nights(checkIn, checkOut) {
  const a = new Date(checkIn).getTime()
  const b = new Date(checkOut).getTime()
  return Math.ceil((b - a) / 86400000)
}

export function HotelDetailsPage() {
  const { hotelId } = useParams()
  const nav = useNavigate()
  const { isAuthenticated, user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [hotel, setHotel] = useState(null)
  const [error, setError] = useState('')

  const [roomType, setRoomType] = useState('')
  const [guests, setGuests] = useState(2)
  const [checkIn, setCheckIn] = useState(toISODateInput(Date.now() + 86400000))
  const [checkOut, setCheckOut] = useState(toISODateInput(Date.now() + 4 * 86400000))
  const [submitting, setSubmitting] = useState(false)

  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsError, setReviewsError] = useState('')
  const [stats, setStats] = useState(null)
  const [reviews, setReviews] = useState([])

  const [myRating, setMyRating] = useState(5)
  const [myReview, setMyReview] = useState('')
  const [myImages, setMyImages] = useState([])
  const [reviewSubmitting, setReviewSubmitting] = useState(false)

  const [similar, setSimilar] = useState([])
  const [availability, setAvailability] = useState(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get(`/hotels/${hotelId}`)
        if (!alive) return
        setHotel(res.hotel)
        const first = res.hotel?.rooms?.[0]?.type || ''
        setRoomType(first)
        // Similar hotels (best-effort)
        api
          .get(`/hotels/${hotelId}/similar`)
          .then((r) => setSimilar(r.hotels || []))
          .catch(() => {})
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load hotel')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [hotelId])

  async function loadReviews() {
    setReviewsLoading(true)
    setReviewsError('')
    try {
      const res = await api.get(`/reviews/hotels/${encodeURIComponent(hotelId)}`)
      setStats(res.stats)
      setReviews(res.reviews || [])
    } catch (e) {
      setReviewsError(e.response?.data?.message || 'Failed to load reviews')
    } finally {
      setReviewsLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotelId])

  const selectedRoom = useMemo(() => {
    return hotel?.rooms?.find((r) => r.type === roomType) || null
  }, [hotel, roomType])

  const computed = useMemo(() => {
    const n = nights(checkIn, checkOut)
    const per = selectedRoom?.pricePerNight || 0
    const total = n > 0 ? n * per : 0
    return { nights: n, perNight: per, total }
  }, [checkIn, checkOut, selectedRoom])

  async function checkAvailability() {
    setAvailabilityLoading(true)
    try {
      const res = await api.get(
        `/hotels/${encodeURIComponent(hotelId)}/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(
          checkOut,
        )}&guests=${encodeURIComponent(String(guests))}`,
      )
      setAvailability(res)
      // Pick first bookable room if current selection can't book
      const cur = res.rooms?.find((r) => r.type === roomType)
      if (cur && cur.canBook) return
      const firstBookable = res.rooms?.find((r) => r.canBook)
      if (firstBookable) setRoomType(firstBookable.type)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Availability check failed')
    } finally {
      setAvailabilityLoading(false)
    }
  }

  async function onBook(e) {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error('Please sign in to book')
      nav('/login')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/bookings', {
        hotelId,
        roomType,
        guests: Number(guests),
        checkIn,
        checkOut,
      })
      toast.success('Booking created')
      nav(`/bookings/${res.booking.bookingId}`)
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Booking failed')
    } finally {
      setSubmitting(false)
    }
  }

  const myExisting = useMemo(() => {
    if (!user) return null
    return reviews.find((r) => r.userId === user.id) || null
  }, [reviews, user])

  useEffect(() => {
    if (!myExisting) return
    setMyRating(myExisting.rating || 5)
    setMyReview(myExisting.review || '')
  }, [myExisting])

  async function onSubmitReview(e) {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error('Please sign in to review')
      nav('/login')
      return
    }
    setReviewSubmitting(true)
    try {
      const form = new FormData()
      form.append('hotelId', hotelId)
      form.append('rating', String(Number(myRating)))
      form.append('review', myReview)
      for (const f of myImages) form.append('images', f)
      const res = await api.postForm('/reviews/me', form)
      toast.success(res.message || 'Review saved')
      setMyImages([])
      await loadReviews()
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Failed to save review')
    } finally {
      setReviewSubmitting(false)
    }
  }

  async function onDeleteReview(id) {
    if (!confirm('Delete your review?')) return
    try {
      const res = await api.del(`/reviews/me/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      setMyReview('')
      setMyRating(5)
      await loadReviews()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <main className="page">
      <Helmet>
        <title>{hotel ? `${hotel.name} | TripGo` : 'Hotel | TripGo'}</title>
        {hotel?.description && <meta name="description" content={hotel.description.slice(0, 160)} />}
      </Helmet>
      {loading && <div className="card">Loading…</div>}
      {error && <div className="card"><div className="alert alert-error">{error}</div></div>}
      {hotel && (
        <div className="grid-2">
          <section className="card">
            <ImageSlider images={hotel.images?.length ? hotel.images : [hotel.image].filter(Boolean)} alt={hotel.name} />
            <h2 className="h2" style={{ marginTop: 12 }}>
              {hotel.name}
            </h2>
            <div className="muted">
              {hotel.location}
            </div>
            <div className="row" style={{ marginTop: 10, alignItems: 'center' }}>
              <span className="badge">
                <Stars value={stats?.averageRating || 0} />{' '}
                {(stats?.averageRating || 0).toFixed(2)} / 5
              </span>
              <span className="muted" style={{ fontSize: 13 }}>
                {stats?.totalReviews || 0} reviews
              </span>
            </div>
            <div className="muted" style={{ marginTop: 10 }}>
              {hotel.description || 'Choose a room type and dates to calculate total automatically.'}
            </div>
            {!!hotel.amenities?.length && (
              <div className="amenities">
                {hotel.amenities.slice(0, 10).map((a) => (
                  <span key={a} className="amenity-pill">
                    {a}
                  </span>
                ))}
              </div>
            )}
            <div style={{ marginTop: 12 }}>
              <Link className="btn btn-ghost" to="/hotels">
                Back to hotels
              </Link>
            </div>
          </section>

          <section className="card">
            <h2 className="h2">Booking widget</h2>
            <form className="form" onSubmit={onBook}>
              <label className="field">
                <span>Room type</span>
                <select className="input" value={roomType} onChange={(e) => setRoomType(e.target.value)}>
                  {(hotel.rooms || []).map((r) => (
                    <option key={r.type} value={r.type}>
                      {r.type} — ₹{Number(r.pricePerNight).toLocaleString()}/night (max {r.maxGuests})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid-2" style={{ gap: 12 }}>
                <label className="field">
                  <span>Check-in</span>
                  <input className="input" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} type="date" />
                </label>
                <label className="field">
                  <span>Check-out</span>
                  <input className="input" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} type="date" />
                </label>
              </div>

              <label className="field">
                <span>Guests</span>
                <input
                  className="input"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  type="number"
                  min={1}
                  max={20}
                />
              </label>

              <button
                className="btn btn-ghost full"
                type="button"
                onClick={checkAvailability}
                disabled={availabilityLoading}
              >
                {availabilityLoading ? 'Checking availability…' : 'Check availability'}
              </button>

              {availability?.rooms?.length ? (
                <div className="card" style={{ padding: 12, background: 'rgba(0,0,0,0.18)' }}>
                  <div className="muted" style={{ fontSize: 12 }}>Availability</div>
                  <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
                    {availability.rooms.map((r) => (
                      <div key={r.type} className="avail-row">
                        <div>
                          <b>{r.type}</b>
                          <div className="muted" style={{ fontSize: 12 }}>
                            Max {r.maxGuests} · ₹{Number(r.pricePerNight).toLocaleString()}/night
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className={`badge ${r.canBook ? '' : 'badge-dim'}`}>
                            {r.available} left
                          </div>
                          <button
                            className="btn btn-ghost"
                            type="button"
                            onClick={() => setRoomType(r.type)}
                            disabled={!r.canBook}
                          >
                            Select
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="card" style={{ padding: 12, background: 'rgba(0,0,0,0.18)' }}>
                <div className="muted" style={{ fontSize: 12 }}>
                  Price summary
                </div>
                <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="muted">Nights</span>
                    <b>{Number.isFinite(computed.nights) ? computed.nights : '—'}</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="muted">Per night</span>
                    <b>₹{computed.perNight.toLocaleString()}</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="muted">Total</span>
                    <b>₹{computed.total.toLocaleString()}</b>
                  </div>
                </div>
              </div>

              <button className="btn full" type="submit" disabled={submitting}>
                {submitting ? 'Creating booking…' : 'Confirm booking'}
              </button>
              {!isAuthenticated && (
                <div className="muted" style={{ fontSize: 12 }}>
                  You’ll be asked to sign in before booking.
                </div>
              )}
            </form>
          </section>
        </div>
      )}

      {hotel && (
        <section className="card" style={{ marginTop: 14 }}>
          <h2 className="h2" style={{ margin: 0 }}>Google Maps</h2>
          <div className="muted" style={{ marginTop: 6 }}>
            Hotel location, nearby places, distance and directions.
          </div>
          <div style={{ marginTop: 12 }}>
            <GoogleHotelMap hotel={hotel} />
          </div>
        </section>
      )}

      {hotel && (
        <section className="card" style={{ marginTop: 14 }}>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="h2" style={{ margin: 0 }}>Similar hotels</h2>
            <Link className="btn btn-ghost" to="/hotels">See all</Link>
          </div>
          {similar.length === 0 ? (
            <div className="muted" style={{ marginTop: 10 }}>No similar hotels found yet.</div>
          ) : (
            <div className="hotel-grid" style={{ marginTop: 12 }}>
              {similar.map((h) => (
                <Link key={h._id} to={`/hotels/${h._id}`} className="hotel-card">
                  <div className="hotel-img" style={{ backgroundImage: `url(${h.images?.[0] || h.image || ''})` }} />
                  <div style={{ padding: 12 }}>
                    <div style={{ fontWeight: 900 }}>{h.name}</div>
                    <div className="muted" style={{ fontSize: 13 }}>{h.location}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {hotel && (
        <section className="card" style={{ marginTop: 14 }}>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="h2" style={{ margin: 0 }}>
                Reviews & Ratings
              </h2>
              <div className="muted">1–5 stars, with photos.</div>
            </div>
            <button className="btn btn-ghost" onClick={loadReviews} disabled={reviewsLoading}>
              Refresh
            </button>
          </div>

          {reviewsLoading && <div className="muted" style={{ marginTop: 12 }}>Loading…</div>}
          {reviewsError && <div className="alert alert-error" style={{ marginTop: 12 }}>{reviewsError}</div>}

          {stats && (
            <div className="review-summary">
              <div className="review-avg">
                <div className="review-avg-num">{(stats.averageRating || 0).toFixed(2)}</div>
                <div><Stars value={stats.averageRating || 0} /></div>
                <div className="muted" style={{ fontSize: 12 }}>{stats.totalReviews} total</div>
              </div>
              <div className="review-breakdown">
                {[5, 4, 3, 2, 1].map((s) => {
                  const c = stats.breakdown?.[s] || 0
                  const pct = stats.totalReviews ? (c / stats.totalReviews) * 100 : 0
                  return (
                    <div key={s} className="rb-row">
                      <span className="muted">{s}★</span>
                      <div className="rb-bar">
                        <div className="rb-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="muted" style={{ width: 32, textAlign: 'right' }}>{c}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="card" style={{ marginTop: 12, background: 'rgba(0,0,0,0.16)' }}>
            <h3 className="h2" style={{ marginBottom: 8 }}>
              {myExisting ? 'Edit your review' : 'Add a review'}
            </h3>
            <form className="form" onSubmit={onSubmitReview}>
              <label className="field">
                <span>Rating</span>
                <select className="input" value={myRating} onChange={(e) => setMyRating(Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Review</span>
                <textarea
                  className="input"
                  rows={4}
                  value={myReview}
                  onChange={(e) => setMyReview(e.target.value)}
                  placeholder="Share your experience…"
                  required
                />
              </label>
              <label className="field">
                <span>Photos (optional, up to 6)</span>
                <input
                  className="input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={(e) => setMyImages(Array.from(e.target.files || []).slice(0, 6))}
                />
              </label>
              <div className="row">
                <button className="btn" type="submit" disabled={reviewSubmitting}>
                  {reviewSubmitting ? 'Saving…' : 'Save review'}
                </button>
                {myExisting && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onDeleteReview(myExisting.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
              {!isAuthenticated && (
                <div className="muted" style={{ fontSize: 12 }}>
                  Sign in to add or edit a review.
                </div>
              )}
            </form>
          </div>

          <div style={{ marginTop: 12 }} className="booking-list">
            {reviews
              .filter((r) => !r.isHidden)
              .map((r) => (
                <div key={r.id} className="booking-row" style={{ alignItems: 'start' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div className="dash-avatar" style={{ width: 40, height: 40 }}>
                      {r.user?.avatar ? (
                        <img
                          src={(import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000') + r.user.avatar}
                          alt=""
                        />
                      ) : (
                        <span>{(r.user?.name || 'U')[0]?.toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 900 }}>{r.user?.name || 'User'}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        <Stars value={r.rating} /> · {new Date(r.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div style={{ flex: 1, marginLeft: 12 }}>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{r.review}</div>
                    {r.images?.length > 0 && (
                      <div className="review-images">
                        {r.images.map((img) => (
                          <a
                            key={img}
                            href={(import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000') + img}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img
                              src={(import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000') + img}
                              alt=""
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
    </main>
  )
}

