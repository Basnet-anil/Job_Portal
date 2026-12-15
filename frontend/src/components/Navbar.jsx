import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">Job<span>Portal</span></Link>
      <div className="nav-links">
        <Link to="/jobs">Browse Jobs</Link>
        {user ? (
          <>
            {user.role === 'admin' ? (
              <Link to="/admin">Admin Panel</Link>
            ) : (
              <>
                <Link to="/dashboard">Dashboard</Link>
                {user.role === 'seeker' && <Link to="/saved">Saved Jobs</Link>}
                <Link to="/profile">Profile</Link>
              </>
            )}
            <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-register">Register</Link>
          </>
        )}
        <button className="btn-theme" onClick={toggle} title="Toggle dark mode">
          {dark ? '☀️' : '🌙'}
        </button>
      </div>
    </nav>
  );
}
