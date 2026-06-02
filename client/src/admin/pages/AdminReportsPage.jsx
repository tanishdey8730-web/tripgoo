import { api } from '../../utils/api.js'

export function AdminReportsPage() {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')
  const client = api.getClient()

  async function download(path, filename) {
    const res = await client.get(path, { responseType: 'blob' })
    const blob = new Blob([res.data], { type: res.headers['content-type'] || 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Reports
          </h2>
          <div className="muted">Export CSV reports for bookings, payments, users.</div>
        </div>
      </div>

      <div className="dash-actions" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <button
          className="card dash-link"
          onClick={() => download('/admin/reports/bookings.csv', `tripgo_bookings_${Date.now()}.csv`)}
        >
          <b>Bookings CSV</b>
          <div className="muted">Download latest bookings export.</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
            Endpoint: {base}/api/admin/reports/bookings.csv
          </div>
        </button>
        <button
          className="card dash-link"
          onClick={() => download('/admin/reports/payments.csv', `tripgo_payments_${Date.now()}.csv`)}
        >
          <b>Payments CSV</b>
          <div className="muted">Download payments export.</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
            Endpoint: {base}/api/admin/reports/payments.csv
          </div>
        </button>
        <button
          className="card dash-link"
          onClick={() => download('/admin/reports/users.csv', `tripgo_users_${Date.now()}.csv`)}
        >
          <b>Users CSV</b>
          <div className="muted">Download users export.</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
            Endpoint: {base}/api/admin/reports/users.csv
          </div>
        </button>
      </div>
    </div>
  )
}

