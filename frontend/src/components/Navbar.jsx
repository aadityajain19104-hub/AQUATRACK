import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, helplinePhone, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const homePath = user
    ? user.role === 'ADMIN'
      ? '/admin'
      : user.depositPaid
        ? '/chat'
        : '/deposit'
    : '/reviews';

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="hamburger-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ☰
          </button>
          <Link to={homePath} className="brand-link">
            <span className="brand-drop">💧</span> AquaTrack
          </Link>
        </div>

        <div className="topbar-right">
          {user ? (
            <span className="role-pill">
              {user.name} ({user.role})
            </span>
          ) : (
            <div className="topbar-guest-actions">
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>
      </header>

      {menuOpen && (
        <div className="drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <nav className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <strong>AquaTrack Menu</strong>
              <button
                type="button"
                className="btn-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <div className="drawer-links">
              <Link to={homePath} onClick={() => setMenuOpen(false)}>
                Home
              </Link>

              <Link to="/reviews" onClick={() => setMenuOpen(false)}>
                Customer Reviews
              </Link>

              {user && (
                <Link to="/profile" onClick={() => setMenuOpen(false)}>
                  Profile &amp; Deposit
                </Link>
              )}

              {user && user.role === 'USER' && user.depositPaid && (
                <Link to="/chat" onClick={() => setMenuOpen(false)}>
                  Order Chat
                </Link>
              )}

              {user && user.role === 'ADMIN' && (
                <>
                  <Link to="/admin" onClick={() => setMenuOpen(false)}>
                    Admin Live Map
                  </Link>
                  <Link to="/admin/campers" onClick={() => setMenuOpen(false)}>
                    Camper Inventory &amp; QR
                  </Link>
                </>
              )}

              <a href={`tel:${helplinePhone}`} onClick={() => setMenuOpen(false)}>
                Helpline ({helplinePhone})
              </a>

              {user ? (
                <button type="button" className="btn btn-danger drawer-logout" onClick={handleLogout}>
                  Log Out
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
