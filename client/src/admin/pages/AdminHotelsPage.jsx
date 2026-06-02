import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function AdminHotelsPage() {
  const [loading, setLoading] = useState(true)
  const [hotels, setHotels] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    location: '',
    description: '',
    image: '',
    amenities: '',
  })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
      const res = await api.get(`/admin/hotels${qs}`)
      setHotels(res.hotels || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load hotels')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function create(e) {
    e.preventDefault()
    try {
      const payload = {
        ...form,
        amenities: form.amenities
          ? form.amenities.split(',').map((x) => x.trim()).filter(Boolean)
          : [],
        images: form.image ? [form.image] : [],
        rooms: [
          { type: 'Standard', pricePerNight: 5000, maxGuests: 2, inventory: 10 },
          { type: 'Deluxe', pricePerNight: 8000, maxGuests: 3, inventory: 6 },
          { type: 'Suite', pricePerNight: 12000, maxGuests: 4, inventory: 3 },
        ],
      }
      const res = await api.post('/admin/hotels', payload)
      toast.success(res.message || 'Created')
      setForm({ name: '', location: '', description: '', image: '', amenities: '' })
      await load()
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Create failed')
    }
  }

  async function update(id, patch) {
    try {
      const res = await api.put(`/admin/hotels/${encodeURIComponent(id)}`, patch)
      toast.success(res.message || 'Updated')
      setHotels((prev) => prev.map((h) => (h._id === id ? res.hotel : h)))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed')
    }
  }

  async function remove(id) {
    if (!confirm('Delete this hotel?')) return
    try {
      const res = await api.del(`/admin/hotels/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      setHotels((prev) => prev.filter((h) => h._id !== id))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Hotel Management
          </h2>
          <div className="muted">Add, edit, delete hotels.</div>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="row">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hotels…" />
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Search
        </button>
      </div>

      {loading && <div className="card" style={{ marginTop: 12 }}>Loading…</div>}
      {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

      <div className="card" style={{ marginTop: 12 }}>
        <h3 className="h2">Add hotel</h3>
        <form className="form" onSubmit={create}>
          <label className="field">
            <span>Name</span>
            <input className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </label>
          <label className="field">
            <span>Location</span>
            <input className="input" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </label>
          <label className="field">
            <span>Image URL</span>
            <input className="input" value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} />
          </label>
          <label className="field">
            <span>Amenities (comma separated)</span>
            <input className="input" value={form.amenities} onChange={(e) => setForm((p) => ({ ...p, amenities: e.target.value }))} />
          </label>
          <button className="btn full" type="submit">
            Create
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 className="h2">All hotels</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Location</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map((h) => (
                <tr key={h._id}>
                  <td style={{ fontWeight: 900 }}>{h.name}</td>
                  <td className="muted">{h.location}</td>
                  <td>{h.active ? 'Yes' : 'No'}</td>
                  <td>
                    <div className="row">
                      <button className="btn btn-ghost" onClick={() => update(h._id, { active: !h.active })}>
                        {h.active ? 'Disable' : 'Enable'}
                      </button>
                      <button className="btn btn-ghost" onClick={() => remove(h._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

