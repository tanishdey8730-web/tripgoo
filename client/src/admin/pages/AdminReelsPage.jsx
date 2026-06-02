import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

const DEFAULT = {
  title: '',
  destination: '',
  category: 'Travel',
  videoUrl: '',
  thumbnail: '',
  tags: 'beach,sunset,luxury',
  creatorName: 'TripGo Creators',
  creatorHandle: '@tripgo',
  active: true,
}

export function AdminReelsPage() {
  const [loading, setLoading] = useState(true)
  const [reels, setReels] = useState([])
  const [form, setForm] = useState(DEFAULT)
  const [saving, setSaving] = useState(false)

  async function refresh() {
    setLoading(true)
    try {
      const res = await api.get('/vx/admin/reels')
      setReels(res.reels || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function create() {
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        destination: form.destination,
        category: form.category,
        videoUrl: form.videoUrl,
        thumbnail: form.thumbnail,
        tags: String(form.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        creator: { name: form.creatorName, handle: form.creatorHandle, avatar: '' },
        active: true,
      }
      const res = await api.post('/vx/admin/reels', payload)
      toast.success(res.message || 'Created')
      setForm(DEFAULT)
      await refresh()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Create failed')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    if (!confirm('Delete this reel?')) return
    try {
      const res = await api.delete(`/vx/admin/reels/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      await refresh()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="card">
        <h2 className="h2" style={{ marginTop: 0 }}>
          Reels
        </h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Add Instagram-style travel reels (MP4 URL or uploaded file URL).
        </p>

        <div className="row" style={{ gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <input className="input" placeholder="Destination" value={form.destination} onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))} />
          <input className="input" placeholder="Category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
          <input className="input" placeholder="Video URL (mp4)" value={form.videoUrl} onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))} />
          <input className="input" placeholder="Thumbnail URL" value={form.thumbnail} onChange={(e) => setForm((f) => ({ ...f, thumbnail: e.target.value }))} />
          <input className="input" placeholder="Tags (comma-separated)" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
          <input className="input" placeholder="Creator name" value={form.creatorName} onChange={(e) => setForm((f) => ({ ...f, creatorName: e.target.value }))} />
          <input className="input" placeholder="Creator handle" value={form.creatorHandle} onChange={(e) => setForm((f) => ({ ...f, creatorHandle: e.target.value }))} />
        </div>

        <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
          <button className="btn" type="button" onClick={create} disabled={saving}>
            {saving ? 'Saving…' : 'Create Reel'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="h3" style={{ margin: 0 }}>
            Existing Reels
          </h3>
          <button className="btn btn-ghost" type="button" onClick={refresh} disabled={loading}>
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="muted" style={{ marginTop: 10 }}>
            Loading…
          </div>
        ) : (
          <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
            {reels.map((r) => (
              <div key={r._id} className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {r.destination} · {Number(r.views || 0).toLocaleString()} views · {Number(r.likes || 0).toLocaleString()} likes
                  </div>
                </div>
                <div className="row">
                  <button className="btn btn-ghost" type="button" onClick={() => navigator.clipboard?.writeText(r._id).then(() => toast.success('Copied ID'))}>
                    Copy ID
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => remove(r._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

