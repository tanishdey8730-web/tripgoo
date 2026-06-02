import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'
import { Stars } from '../components/Stars.jsx'

export function AdminReviewsPage() {
  const [loading, setLoading] = useState(true)
  const [reviews, setReviews] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
      const res = await api.get(`/reviews/admin${qs}`)
      setReviews(res.reviews || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <main className="page">
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="h2" style={{ margin: 0 }}>
            Admin · Review Moderation
          </h2>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <input
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search review text…"
          />
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            Search
          </button>
        </div>

        {loading && <div className="muted" style={{ marginTop: 12 }}>Loading…</div>}
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

        {!loading && !error && (
          <div style={{ overflowX: 'auto', marginTop: 12 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Hotel</th>
                  <th>User</th>
                  <th>Hidden</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <Stars value={r.rating} />
                      <div className="muted" style={{ fontSize: 12 }}>{r.rating}/5</div>
                    </td>
                    <td style={{ maxWidth: 480 }}>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{r.review}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                        {new Date(r.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td className="muted" style={{ fontSize: 12 }}>
                      {r.hotelId}
                    </td>
                    <td className="muted" style={{ fontSize: 12 }}>
                      {r.userId}
                    </td>
                    <td>{r.isHidden ? 'Yes' : 'No'}</td>
                    <td>
                      <div className="row">
                        <button
                          className="btn btn-ghost"
                          onClick={async () => {
                            const reason = r.isHidden ? '' : prompt('Hidden reason (optional):', 'Spam')
                            try {
                              const res = await api.patch(`/reviews/admin/${encodeURIComponent(r._id)}`, {
                                isHidden: !r.isHidden,
                                hiddenReason: reason || '',
                              })
                              toast.success(res.message || 'Updated')
                              await load()
                            } catch (e) {
                              toast.error(e.response?.data?.message || 'Failed')
                            }
                          }}
                        >
                          {r.isHidden ? 'Unhide' : 'Hide'}
                        </button>
                        <button
                          className="btn btn-ghost"
                          onClick={async () => {
                            if (!confirm('Delete this review?')) return
                            try {
                              const res = await api.del(`/reviews/admin/${encodeURIComponent(r._id)}`)
                              toast.success(res.message || 'Deleted')
                              setReviews((prev) => prev.filter((x) => x._id !== r._id))
                            } catch (e) {
                              toast.error(e.response?.data?.message || 'Delete failed')
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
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

