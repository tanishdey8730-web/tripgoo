import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')
    try {
      const res = await forgotPassword({ email })
      setMessage(res.message || 'If that email exists, a reset link has been sent.')
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-grid">
        <div className="card">
          <h2 className="h2">Forgot password</h2>
          <p className="muted">We’ll email you a reset link.</p>
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>
            {error && <div className="alert alert-error">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}
            <button className="btn full" type="submit" disabled={loading}>
              {loading ? 'Sending…' : 'Send reset email'}
            </button>
          </form>
          <div className="auth-links">
            <Link to="/login">Back to login</Link>
          </div>
        </div>
      </div>
    </main>
  )
}

