import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const nav = useNavigate()
  const [params] = useSearchParams()

  const initial = useMemo(
    () => ({
      email: params.get('email') || '',
      token: params.get('token') || '',
    }),
    [params],
  )

  const [email, setEmail] = useState(initial.email)
  const [token, setToken] = useState(initial.token)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const res = await resetPassword({ email, token, password, confirmPassword })
      setMessage(res.message || 'Password reset successful')
      nav('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-grid">
        <div className="card">
          <h2 className="h2">Reset password</h2>
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>
            <label className="field">
              <span>Token</span>
              <input value={token} onChange={(e) => setToken(e.target.value)} required />
            </label>
            <label className="field">
              <span>New password</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            </label>
            <label className="field">
              <span>Confirm</span>
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                required
              />
            </label>
            {error && <div className="alert alert-error">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}
            <button className="btn full" type="submit" disabled={loading}>
              {loading ? 'Resetting…' : 'Reset password'}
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

