import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function VerifyEmailPage() {
  const { verifyEmail } = useAuth()
  const [params] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const initial = useMemo(
    () => ({
      email: params.get('email') || '',
      token: params.get('token') || '',
    }),
    [params],
  )
  const [email, setEmail] = useState(initial.email)
  const [token, setToken] = useState(initial.token)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const res = await verifyEmail({ email, token })
      setMessage(res.message || 'Verified. You can now login.')
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-grid">
        <div className="card">
          <h2 className="h2">Verify your email</h2>
          <p className="muted">Paste the token from the email (or open the email link).</p>
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>
            <label className="field">
              <span>Token</span>
              <input value={token} onChange={(e) => setToken(e.target.value)} required />
            </label>
            {error && <div className="alert alert-error">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}
            <button className="btn full" type="submit" disabled={loading}>
              {loading ? 'Verifying…' : 'Verify'}
            </button>
          </form>
          <div className="auth-links">
            <Link to="/login">Go to login</Link>
          </div>
        </div>
      </div>
    </main>
  )
}

