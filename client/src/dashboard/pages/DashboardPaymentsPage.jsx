import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'

export function DashboardPaymentsPage() {
  const [loading, setLoading] = useState(true)
  const [payments, setPayments] = useState([])
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/payments/me')
      setPayments(res.payments || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Payment History
          </h2>
          <div className="muted">All recorded payments (mock provider for now).</div>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <div className="card" style={{ marginTop: 12 }}>
          {payments.length === 0 ? (
            <div className="muted">No payments yet. (Create a booking, then record a mock payment.)</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Booking</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Provider ref</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontSize: 12 }}>{new Date(p.createdAt).toLocaleString()}</td>
                      <td style={{ fontWeight: 900 }}>{p.bookingCode || '—'}</td>
                      <td style={{ fontWeight: 900 }}>
                        ₹{Number(p.amount || 0).toLocaleString()}
                      </td>
                      <td>{p.method}</td>
                      <td>{p.status}</td>
                      <td className="muted" style={{ fontSize: 12 }}>
                        {p.providerRef || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

