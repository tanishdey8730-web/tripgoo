import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function AdminTripsPage() {
  const [loading, setLoading] = useState(true)
  const [trips, setTrips] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', destination: '', image: '', days: 0, nights: 0, pricePerPerson: 0 })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
      const res = await api.get(`/admin/trips${qs}`)
      setTrips(res.trips || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load trips')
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
        days: Number(form.days || 0),
        nights: Number(form.nights || 0),
        pricePerPerson: Number(form.pricePerPerson || 0),
      }
      const res = await api.post('/admin/trips', payload)
      toast.success(res.message || 'Created')
      setForm({ name: '', destination: '', image: '', days: 0, nights: 0, pricePerPerson: 0 })
      await load()
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Create failed')
    }
  }

  async function remove(id) {
    if (!confirm('Delete this trip?')) return
    try {
      const res = await api.del(`/admin/trips/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      setTrips((prev) => prev.filter((t) => t._id !== id))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Trip Management
          </h2>
          <div className="muted">Add and remove trips.</div>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="row">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search trips…" />
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Search
        </button>
      </div>

      {loading && <div className="card" style={{ marginTop: 12 }}>Loading…</div>}
      {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

      <div className="card" style={{ marginTop: 12 }}>
        <h3 className="h2">Add trip</h3>
        <form className="form" onSubmit={create}>
          <label className="field">
            <span>Name</span>
            <input className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </label>
          <label className="field">
            <span>Destination</span>
            <input className="input" value={form.destination} onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))} />
          </label>
          <label className="field">
            <span>Image URL</span>
            <input className="input" value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} />
          </label>
          <div className="grid-2" style={{ gap: 12 }}>
            <label className="field">
              <span>Days</span>
              <input className="input" type="number" value={form.days} onChange={(e) => setForm((p) => ({ ...p, days: e.target.value }))} />
            </label>
            <label className="field">
              <span>Nights</span>
              <input className="input" type="number" value={form.nights} onChange={(e) => setForm((p) => ({ ...p, nights: e.target.value }))} />
            </label>
          </div>
          <label className="field">
            <span>Price per person</span>
            <input className="input" type="number" value={form.pricePerPerson} onChange={(e) => setForm((p) => ({ ...p, pricePerPerson: e.target.value }))} />
          </label>
          <button className="btn full" type="submit">
            Create
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 className="h2">All trips</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Destination</th>
                <th>Days/Nights</th>
                <th>Price</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {trips.map((t) => (
                <tr key={t._id}>
                  <td style={{ fontWeight: 900 }}>{t.name}</td>
                  <td className="muted">{t.destination}</td>
                  <td className="muted">{t.days} / {t.nights}</td>
                  <td style={{ fontWeight: 900 }}>₹{Number(t.pricePerPerson || 0).toLocaleString()}</td>
                  <td>
                    <button className="btn btn-ghost" onClick={() => remove(t._id)}>
                      Delete
                    </button>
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

