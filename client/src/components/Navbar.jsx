import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getUserInitials } from '../utils/formatters';

/**
 * Sticky responsive navigation bar adapting links to the current user's role.
 */
export default function Navbar() {
  const { user, isAuthenticated, isStudent, isOrganizer, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    showToast('You have been logged out.', 'info');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            EH
          </span>
          <span>EventHub</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Explore Events
            </NavLink>

            {isStudent && (
              <NavLink
                to="/my-tickets"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                My Tickets
              </NavLink>
            )}

            {isOrganizer && (
              <>
                <NavLink
                  to="/organizer/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/organizer/events/new"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Create Event
                </NavLink>
              </>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated && user ? (
              <>
                <div className="user-pill" title={user.email}>
                  <span className="user-avatar" aria-hidden="true">
                    {getUserInitials(user.name)}
                  </span>
                  <span className="user-name">{user.name}</span>
                  <span className={`role-chip ${user.role}`}>{user.role}</span>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" onClick={closeMenu}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
