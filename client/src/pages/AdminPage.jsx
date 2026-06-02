import { useEffect, useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { api } from '../utils/api.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

export function AdminPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await api.get('/admin/analytics')
        if (!alive) return
        setData(res)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load admin area')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const chart = useMemo(() => {
    const items = data?.charts?.revenueLast30Days || []
    return {
      labels: items.map((x) => x.date),
      datasets: [
        {
          label: 'Revenue',
          data: items.map((x) => x.total),
          borderColor: '#c9a84c',
          backgroundColor: 'rgba(201,168,76,0.18)',
          tension: 0.35,
        },
      ],
    }
  }, [data])

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Analytics
          </h2>
          <div className="muted">Revenue, users, bookings, hotels.</div>
        </div>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="dash-grid">
            <div className="dash-stat">
              <div className="muted">Revenue</div>
              <div className="dash-num">₹{Number(data.kpis.revenueTotal || 0).toLocaleString()}</div>
            </div>
            <div className="dash-stat">
              <div className="muted">Users</div>
              <div className="dash-num">{data.kpis.users}</div>
            </div>
            <div className="dash-stat">
              <div className="muted">Bookings</div>
              <div className="dash-num">{data.kpis.bookings}</div>
            </div>
            <div className="dash-stat">
              <div className="muted">Hotels</div>
              <div className="dash-num">{data.kpis.hotels}</div>
            </div>
            <div className="dash-stat">
              <div className="muted">Reviews</div>
              <div className="dash-num">{data.kpis.reviews}</div>
            </div>
            <div className="dash-stat">
              <div className="muted">Trips / Flights</div>
              <div className="dash-num">
                {data.kpis.trips} / {data.kpis.flights}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <h3 className="h2" style={{ marginBottom: 10 }}>
              Revenue (last 30 days)
            </h3>
            <Line data={chart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        </>
      )}
    </div>
  )
}

