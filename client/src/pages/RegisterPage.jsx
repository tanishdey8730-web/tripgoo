import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function RegisterPage() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await register({ name, email, password, confirmPassword })
      setSuccess(res.message || 'Registered. Please check your email to verify.')
      nav(`/verify-email?email=${encodeURIComponent(email)}`)
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-grid">
        <div className="card">
          <h2 className="h2">Create your account</h2>
          <p className="muted">You must verify your email before logging in.</p>
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="field">
              <span>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>
            <label className="field">
              <span>Password</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
              <small className="help">
                8+ chars, uppercase, lowercase, number.
              </small>
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                required
              />
            </label>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <button className="btn full" type="submit" disabled={loading}>
              {loading ? 'Creating…' : 'Create account'}
            </button>
          </form>
          <div className="auth-links">
            <Link to="/login">Already have an account?</Link>
          </div>
        </div>
      </div>
    </main>
  )
}

