import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../../utils/api.js'
import { useAuth } from '../../state/AuthContext.jsx'

export function DashboardSettingsPage() {
  const { loadMe } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [marketingEmails, setMarketingEmails] = useState(true)
  const [productUpdates, setProductUpdates] = useState(true)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/settings/me')
      setCurrency(res.settings?.currency || 'INR')
      setMarketingEmails(Boolean(res.settings?.marketingEmails))
      setProductUpdates(Boolean(res.settings?.productUpdates))
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onSave(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await api.put('/settings/me', { currency, marketingEmails, productUpdates })
      toast.success(res.message || 'Saved')
      await loadMe()
    } catch (e2) {
      setError(e2.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-head">
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            Account Settings
          </h2>
          <div className="muted">Preferences and communication settings.</div>
        </div>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <div className="card" style={{ marginTop: 12 }}>
          <form className="form" onSubmit={onSave}>
            <label className="field">
              <span>Preferred currency</span>
              <select className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={marketingEmails}
                onChange={(e) => setMarketingEmails(e.target.checked)}
              />
              <span>Receive marketing emails</span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={productUpdates}
                onChange={(e) => setProductUpdates(e.target.checked)}
              />
              <span>Receive product updates</span>
            </label>

            <button className="btn full" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

