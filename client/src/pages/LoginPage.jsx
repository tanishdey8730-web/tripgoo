import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function LoginPage() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email, password, rememberMe })
      nav('/profile')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-grid">
        <div className="card">
          <h2 className="h2">Sign in</h2>
          <p className="muted">Use your verified email to login.</p>
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>
            <label className="field">
              <span>Password</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            </label>
            <label className="check">
              <input checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} type="checkbox" />
              <span>Remember me</span>
            </label>
            {error && <div className="alert alert-error">{error}</div>}
            <button className="btn full" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <div className="auth-links">
            <Link to="/forgot-password">Forgot password?</Link>
            <Link to="/register">Create account</Link>
          </div>
        </div>
      </div>
    </main>
  )
}

