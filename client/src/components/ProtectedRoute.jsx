import { Navigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function ProtectedRoute({ children, roles }) {
  const { loading, isAuthenticated, user } = useAuth()
  if (loading) return <div className="page"><div className="card">Loading…</div></div>
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles?.length && !roles.includes(user?.role)) return <Navigate to="/" replace />
  return children
}

