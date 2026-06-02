import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

const DEFAULT = {
  title: '',
  destination: '',
  category: 'Hotel',
  thumbnail: '',
  hotelId: '',
  areas: [
    {
      areaId: 'lobby',
      name: 'Lobby',
      panoramaUrl: '',
      thumbnailUrl: '',
      hotspots: [],
    },
  ],
  active: true,
}

export function AdminVirtualToursPage() {
  const [loading, setLoading] = useState(true)
  const [tours, setTours] = useState([])
  const [form, setForm] = useState(DEFAULT)
  const [saving, setSaving] = useState(false)

  async function refresh() {
    setLoading(true)
    try {
      const res = await api.get('/vx/admin/tours')
      setTours(res.tours || [])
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
      const payload = { ...form, hotelId: form.hotelId || null }
      const res = await api.post('/vx/admin/tours', payload)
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
    if (!confirm('Delete this tour?')) return
    try {
      const res = await api.delete(`/vx/admin/tours/${encodeURIComponent(id)}`)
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
          Virtual Tours
        </h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Create tours and define areas (Lobby, Rooms, Pool, Spa…) with panorama URLs + hotspots.
        </p>

        <div className="row" style={{ gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <input
            className="input"
            placeholder="Destination (e.g. Goa, India)"
            value={form.destination}
            onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
          />
          <input className="input" placeholder="Category (Hotel/Resort…)" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
          <input className="input" placeholder="Thumbnail URL" value={form.thumbnail} onChange={(e) => setForm((f) => ({ ...f, thumbnail: e.target.value }))} />
          <input className="input" placeholder="Optional HotelId (Mongo ObjectId)" value={form.hotelId} onChange={(e) => setForm((f) => ({ ...f, hotelId: e.target.value }))} />
        </div>

        <div className="card" style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 900, marginBottom: 10 }}>First Area</div>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <input
              className="input"
              placeholder="Area ID (lobby, deluxe, suite...)"
              value={form.areas?.[0]?.areaId || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  areas: [{ ...(f.areas?.[0] || {}), areaId: e.target.value }, ...(f.areas || []).slice(1)],
                }))
              }
            />
            <input
              className="input"
              placeholder="Area Name"
              value={form.areas?.[0]?.name || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  areas: [{ ...(f.areas?.[0] || {}), name: e.target.value }, ...(f.areas || []).slice(1)],
                }))
              }
            />
            <input
              className="input"
              placeholder="Panorama URL (equirectangular image URL)"
              value={form.areas?.[0]?.panoramaUrl || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  areas: [{ ...(f.areas?.[0] || {}), panoramaUrl: e.target.value }, ...(f.areas || []).slice(1)],
                }))
              }
            />
            <input
              className="input"
              placeholder="Area Thumbnail URL"
              value={form.areas?.[0]?.thumbnailUrl || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  areas: [{ ...(f.areas?.[0] || {}), thumbnailUrl: e.target.value }, ...(f.areas || []).slice(1)],
                }))
              }
            />
          </div>
          <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>
            After creation, you can edit full area lists & hotspots via API or we can extend this UI to be a full editor next.
          </div>
        </div>

        <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
          <button className="btn" type="button" onClick={create} disabled={saving}>
            {saving ? 'Saving…' : 'Create Tour'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="h3" style={{ margin: 0 }}>
            Existing Tours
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
            {tours.map((t) => (
              <div key={t._id} className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {t.destination} · {t.areas?.length || 0} areas
                  </div>
                </div>
                <div className="row">
                  <button className="btn btn-ghost" type="button" onClick={() => navigator.clipboard?.writeText(t._id).then(() => toast.success('Copied ID'))}>
                    Copy ID
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => remove(t._id)}>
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

