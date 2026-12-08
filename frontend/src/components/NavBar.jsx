import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand-mark">
          <span className="brand-dot">M</span>
          <span>MediSlot Clinic</span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Sign In
            </Link>
          )}

          {token && role === 'patient' && (
            <>
              <Link
                to="/book"
                className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
              >
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                className={`nav-link ${
                  location.pathname === '/my-appointments' ? 'active' : ''
                }`}
              >
                My Appointments
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link
              to="/doctor"
              className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
            >
              Doctor Panel
            </Link>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="role-chip">{role}</span>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              {user?.name}
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
