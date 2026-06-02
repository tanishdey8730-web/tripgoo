import { Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function HomePage() {
  const { isAuthenticated, user } = useAuth()
  return (
    <main className="page">
      <div className="hero">
        <div>
          <h1 className="h1">
            TripGo <span className="muted">Authentication</span>
          </h1>
          <p className="lead">
            This is the new React shell for TripGo. Your existing static UI still lives at the repo
            root, and you can progressively migrate it here.
          </p>
          <div className="row">
            {!isAuthenticated ? (
              <>
                <Link className="btn" to="/register">
                  Create account
                </Link>
                <Link className="btn btn-ghost" to="/login">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                <Link className="btn" to="/profile">
                  Go to profile
                </Link>
                {user?.role === 'admin' && (
                  <Link className="btn btn-ghost" to="/admin">
                    Admin area
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
        <div className="card">
          <div className="kpi">
            <div className="kpi-label">Status</div>
            <div className="kpi-value">{isAuthenticated ? 'Signed in' : 'Signed out'}</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Verification</div>
            <div className="kpi-value">{user?.isVerified ? 'Verified' : '—'}</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Role</div>
            <div className="kpi-value">{user?.role || '—'}</div>
          </div>
        </div>
      </div>
    </main>
  )
}

