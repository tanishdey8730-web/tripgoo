import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function AdminUsersPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
      const res = await api.get(`/admin/users${qs}`)
      setUsers(res.users || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function update(id, patch) {
    try {
      const res = await api.put(`/admin/users/${encodeURIComponent(id)}`, patch)
      toast.success(res.message || 'Updated')
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, ...res.user } : u)))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed')
    }
  }

  async function remove(id) {
    if (!confirm('Delete this user?')) return
    try {
      const res = await api.del(`/admin/users/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      setUsers((prev) => prev.filter((u) => u._id !== id))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            User Management
          </h2>
          <div className="muted">Search, verify, change roles, delete.</div>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="row">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" />
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Search
        </button>
      </div>

      {loading && <div className="card" style={{ marginTop: 12 }}>Loading…</div>}
      {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}

      {!loading && !error && (
        <div className="card" style={{ marginTop: 12 }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Verified</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 900 }}>{u.name}</td>
                    <td className="muted">{u.email}</td>
                    <td>
                      <select className="input" value={u.role} onChange={(e) => update(u._id, { role: e.target.value })}>
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="input"
                        value={u.isVerified ? '1' : '0'}
                        onChange={(e) => update(u._id, { isVerified: e.target.value === '1' })}
                      >
                        <option value="1">verified</option>
                        <option value="0">not verified</option>
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-ghost" onClick={() => remove(u._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

