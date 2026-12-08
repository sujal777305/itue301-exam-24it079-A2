import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { token, role, user, logout } = useAuth()

  return (
    <header className="navbar">
      <Link to={token ? '/book' : '/'} className="brand">
        MediSlot
      </Link>
      <nav className="nav-links">
        {!token && (
          <NavLink to="/" end>
            Login
          </NavLink>
        )}
        {token && (
          <>
            <NavLink to="/book">Book</NavLink>
            <NavLink to="/my-appointments">My Appointments</NavLink>
            {role === 'doctor' && <NavLink to="/doctor">Doctor Panel</NavLink>}
          </>
        )}
      </nav>
      {token && (
        <div className="nav-user">
          <span>{user?.name || user?.email || 'Signed in'}</span>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  )
}
