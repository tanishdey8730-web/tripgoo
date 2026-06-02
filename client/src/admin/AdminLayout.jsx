import { NavLink, Outlet } from 'react-router-dom'

export function AdminLayout() {
  return (
    <main className="dash">
      <aside className="dash-side">
        <div className="dash-brand">Admin</div>
        <nav className="dash-nav">
          <NavLink to="/admin" end>
            Analytics
          </NavLink>
          <NavLink to="/admin/hotels">Hotels</NavLink>
          <NavLink to="/admin/users">Users</NavLink>
          <NavLink to="/admin/bookings">Bookings</NavLink>
          <NavLink to="/admin/reviews">Reviews</NavLink>
          <NavLink to="/admin/flights">Flights</NavLink>
          <NavLink to="/admin/trips">Trips</NavLink>
          <NavLink to="/admin/virtual-tours">Virtual Tours</NavLink>
          <NavLink to="/admin/reels">Reels</NavLink>
          <NavLink to="/admin/reports">Reports</NavLink>
        </nav>
      </aside>
      <section className="dash-main">
        <Outlet />
      </section>
    </main>
  )
}

