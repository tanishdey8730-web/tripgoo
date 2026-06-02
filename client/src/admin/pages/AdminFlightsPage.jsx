import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function AdminFlightsPage() {
  const [loading, setLoading] = useState(true)
  const [flights, setFlights] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ airline: '', code: '', from: '', to: '', price: 0 })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
      const res = await api.get(`/admin/flights${qs}`)
      setFlights(res.flights || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load flights')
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
      const res = await api.post('/admin/flights', { ...form, price: Number(form.price || 0) })
      toast.success(res.message || 'Created')
      setForm({ airline: '', code: '', from: '', to: '', price: 0 })
      await load()
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Create failed')
    }
  }

  async function remove(id) {
    if (!confirm('Delete this flight?')) return
    try {
      const res = await api.del(`/admin/flights/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      setFlights((prev) => prev.filter((f) => f._id !== id))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Flight Management
          </h2>
          <div className="muted">Add and remove flights (demo).</div>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="row">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search flights…" />
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Search
        </button>
      </div>

      {loading && <div className="card" style={{ marginTop: 12 }}>Loading…</div>}
      {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

      <div className="card" style={{ marginTop: 12 }}>
        <h3 className="h2">Add flight</h3>
        <form className="form" onSubmit={create}>
          <label className="field">
            <span>Airline</span>
            <input className="input" value={form.airline} onChange={(e) => setForm((p) => ({ ...p, airline: e.target.value }))} />
          </label>
          <label className="field">
            <span>Code</span>
            <input className="input" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} />
          </label>
          <label className="field">
            <span>From</span>
            <input className="input" value={form.from} onChange={(e) => setForm((p) => ({ ...p, from: e.target.value }))} />
          </label>
          <label className="field">
            <span>To</span>
            <input className="input" value={form.to} onChange={(e) => setForm((p) => ({ ...p, to: e.target.value }))} />
          </label>
          <label className="field">
            <span>Price</span>
            <input className="input" type="number" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
          </label>
          <button className="btn full" type="submit">
            Create
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 className="h2">All flights</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Airline</th>
                <th>Code</th>
                <th>Route</th>
                <th>Price</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {flights.map((f) => (
                <tr key={f._id}>
                  <td style={{ fontWeight: 900 }}>{f.airline}</td>
                  <td className="muted">{f.code}</td>
                  <td className="muted">{f.from} → {f.to}</td>
                  <td style={{ fontWeight: 900 }}>₹{Number(f.price || 0).toLocaleString()}</td>
                  <td>
                    <button className="btn btn-ghost" onClick={() => remove(f._id)}>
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

