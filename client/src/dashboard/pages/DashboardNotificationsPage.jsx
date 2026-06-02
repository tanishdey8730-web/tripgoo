import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function DashboardNotificationsPage() {
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState([])
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/notifications/me')
      setNotifications(res.notifications || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const unread = useMemo(() => notifications.filter((n) => !n.readAt).length, [notifications])

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Notifications
          </h2>
          <div className="muted">{unread} unread</div>
        </div>
        <div className="row">
          <button
            className="btn btn-ghost"
            onClick={async () => {
              try {
                const res = await api.post('/notifications/me/mark-all-read', {})
                toast.success(res.message || 'Done')
                await load()
              } catch (e) {
                toast.error(e.response?.data?.message || 'Failed')
              }
            }}
          >
            Mark all read
          </button>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <div className="card" style={{ marginTop: 12 }}>
          {notifications.length === 0 ? (
            <div className="muted">No notifications yet.</div>
          ) : (
            <div className="booking-list">
              {notifications.map((n) => (
                <div key={n._id} className="booking-row" style={{ alignItems: 'start' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      <b style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.title}</b>
                      {!n.readAt && <span className="badge">NEW</span>}
                    </div>
                    <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
                      {n.message}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    {!n.readAt && (
                      <button
                        className="btn btn-ghost"
                        onClick={async () => {
                          try {
                            const res = await api.post(`/notifications/me/${encodeURIComponent(n._id)}/read`, {})
                            toast.success(res.message || 'Marked read')
                            await load()
                          } catch (e) {
                            toast.error(e.response?.data?.message || 'Failed')
                          }
                        }}
                      >
                        Mark read
                      </button>
                    )}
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

