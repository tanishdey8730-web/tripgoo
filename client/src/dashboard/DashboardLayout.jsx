import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export function DashboardLayout() {
  const { user } = useAuth()
  return (
    <main className="dash">
      <aside className="dash-side">
        <div className="dash-brand">Dashboard</div>
        <div className="dash-user">
          <div className="dash-avatar">
            {user?.avatar ? (
              <img src={(import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000') + user.avatar} alt="" />
            ) : (
              <span>{(user?.name || 'U')[0]?.toUpperCase()}</span>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="dash-name">{user?.name}</div>
            <div className="dash-email">{user?.email}</div>
          </div>
        </div>

        <nav className="dash-nav">
          <NavLink to="/dashboard" end>
            Overview
          </NavLink>
          <NavLink to="/dashboard/profile">My Profile</NavLink>
          <NavLink to="/dashboard/bookings">My Bookings</NavLink>
          <NavLink to="/dashboard/favorites">Favorites</NavLink>
          <NavLink to="/dashboard/payments">Payment History</NavLink>
          <NavLink to="/dashboard/notifications">Notifications</NavLink>
          <NavLink to="/dashboard/settings">Account Settings</NavLink>
          <NavLink to="/dashboard/itineraries">Saved itineraries</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin">Admin dashboard</NavLink>}
        </nav>
      </aside>

      <section className="dash-main">
        <Outlet />
      </section>
    </main>
  )
}

