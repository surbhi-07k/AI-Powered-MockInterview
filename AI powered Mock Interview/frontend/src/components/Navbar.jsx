import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiMenu, 
  FiX, 
  FiLogOut, 
  FiFileText, 
  FiPlayCircle, 
  FiClock, 
  FiBarChart2, 
  FiHome,
  FiLogIn,
  FiUserPlus, 
  FiTarget,
} from 'react-icons/fi';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileMenuOpen(false);

  const authLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <FiHome /> },
    { to: '/resume', label: 'Resume', icon: <FiFileText /> },
    { to: '/interview/setup', label: 'Interview', icon: <FiPlayCircle /> },
    { to: '/history', label: 'History', icon: <FiClock /> },
    { to: '/analytics', label: 'Analytics', icon: <FiBarChart2 /> },
    { to: '/readiness', label: 'Readiness', icon: <FiTarget /> },
    { to: '/readiness-history', label: 'Readiness History', icon: <FiClock /> },
  ];

  return (
    <>
      <nav className="navbar-container">
        <div className="navbar-inner container">
          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="navbar-logo" onClick={closeMenu}>
            <span className="logo-emoji">🧠</span>
            <span className="logo-text gradient-text">InterviewAI</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="navbar-desktop">
            {isAuthenticated ? (
              <>
                <div className="nav-links">
                  {authLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? 'nav-link-active' : ''}`
                      }
                    >
                      <span className="nav-icon">{link.icon}</span>
                      <span>{link.label}</span>
                    </NavLink>
                  ))}
                </div>
                <div className="nav-user-section">
                  <span className="user-greeting">
                    {user?.name ? user.name.split(' ')[0] : 'User'}
                  </span>
                  <button onClick={handleLogout} className="btn-logout" title="Logout">
                    <FiLogOut />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="guest-links">
                <Link to="/login" className="btn-secondary nav-btn-compact">
                  <FiLogIn />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="btn-primary nav-btn-compact">
                  <FiUserPlus />
                  <span>Get Started</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-overlay" onClick={closeMenu}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <Link to="/" className="navbar-logo" onClick={closeMenu}>
                <span className="logo-emoji">🧠</span>
                <span className="logo-text gradient-text">InterviewAI</span>
              </Link>
              <button className="mobile-close-btn" onClick={closeMenu}>
                <FiX size={22} />
              </button>
            </div>

            <div className="mobile-drawer-body">
              {isAuthenticated ? (
                <>
                  <div className="mobile-user-info">
                    <div className="mobile-user-avatar">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div>
                      <div className="mobile-user-name">{user?.name || 'User'}</div>
                      <div className="mobile-user-email">{user?.email}</div>
                    </div>
                  </div>

                  <div className="mobile-links-list">
                    {authLinks.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`
                        }
                      >
                        <span className="mobile-icon">{link.icon}</span>
                        <span>{link.label}</span>
                      </NavLink>
                    ))}
                  </div>

                  <div className="mobile-logout-wrapper">
                    <button onClick={handleLogout} className="btn-danger mobile-logout-btn">
                      <FiLogOut />
                      <span>Log Out</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="mobile-guest-links">
                  <Link to="/login" onClick={closeMenu} className="btn-secondary mobile-auth-btn">
                    <FiLogIn />
                    <span>Login</span>
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="btn-primary mobile-auth-btn">
                    <FiUserPlus />
                    <span>Register</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scoped Styles for Navbar */}
      <style>{`
        
/* =========================================================
   INTERVIEW AI — PROFESSIONAL NAVBAR THEME
   Dark Slate | Soft White | Muted Teal | Lavender
========================================================= */

.navbar-container {
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;

  background: rgba(43, 49, 57, 0.96);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  border-bottom: 1px solid rgba(255, 255, 255, 0.13);
  box-shadow: 0 5px 20px rgba(20, 30, 40, 0.12);
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

/* LOGO */

.navbar-logo {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.logo-emoji {
  font-size: 1.6rem;
  line-height: 1;
}

.logo-text {
  font-family: 'Outfit', sans-serif;
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

/* DESKTOP NAVIGATION */

.navbar-desktop {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Navigation text — improved visibility */

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.45rem;

  color: #dce5eb !important;
  text-decoration: none;

  padding: 0.55rem 0.85rem;
  border-radius: var(--radius-sm);

  font-size: 0.9rem;
  font-weight: 550;

  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.10);
  transform: translateY(-2px);
}

/* Active navigation item */

.nav-link-active {
  color: #ffffff !important;
  background: rgba(130, 123, 155, 0.34);
  border: 1px solid rgba(190, 183, 220, 0.20);
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(20, 25, 40, 0.12);
}

.nav-link-active:hover {
  background: rgba(130, 123, 155, 0.44);
}

/* Navigation icons */

.nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  color: #b9cbd5;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.nav-link:hover .nav-icon,
.nav-link-active .nav-icon {
  color: #ffffff;
}

/* USER SECTION */

.nav-user-section {
  display: flex;
  align-items: center;
  gap: 1rem;

  border-left: 1px solid rgba(255, 255, 255, 0.28);
  padding-left: 1.25rem;
}

.user-greeting {
  font-size: 0.88rem;
  color: #e1e8ed !important;
  font-weight: 600;
}

/* LOGOUT BUTTON */

.btn-logout {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;

  background: rgba(189, 98, 107, 0.15);
  color: #ff9ba3 !important;

  border: 1px solid rgba(220, 120, 130, 0.35);

  padding: 0.48rem 0.9rem;
  border-radius: var(--radius-sm);

  font-size: 0.85rem;
  font-weight: 600;

  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-logout svg {
  color: inherit;
}

.btn-logout:hover {
  background: rgba(189, 98, 107, 0.30);
  color: #ffffff !important;
  border-color: rgba(255, 150, 160, 0.55);
  transform: translateY(-2px);
}

/* GUEST LINKS */

.guest-links {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.nav-btn-compact {
  padding: 0.5rem 1.2rem;
  font-size: 0.88rem;
}

/* MOBILE MENU BUTTON */

.mobile-toggle-btn {
  display: none;

  background: transparent;
  border: none;

  color: #f0f4f7 !important;
  cursor: pointer;

  padding: 0.5rem;
}

.mobile-toggle-btn:hover {
  color: #ffffff !important;
}

/* MOBILE OVERLAY */

.mobile-overlay {
  position: fixed;
  inset: 0;

  background: rgba(18, 25, 32, 0.68);
  backdrop-filter: blur(6px);

  z-index: 1001;
  animation: fadeIn 0.2s ease;
}

/* MOBILE DRAWER */

.mobile-drawer {
  position: absolute;
  top: 0;
  right: 0;

  width: 280px;
  max-width: 85%;
  height: 100%;

  background: #35414b;
  border-left: 1px solid rgba(255, 255, 255, 0.13);

  box-shadow: -8px 0 30px rgba(20, 30, 40, 0.25);

  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

.mobile-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding-bottom: 1.25rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.17);
}

.mobile-close-btn {
  background: transparent;
  border: none;

  color: #e5edf2 !important;
  cursor: pointer;
  display: flex;
}

.mobile-close-btn:hover {
  color: #ffffff !important;
}

/* MOBILE DRAWER BODY */

.mobile-drawer-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-top: 1.5rem;
}

/* MOBILE USER INFORMATION */

.mobile-user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;

  border-bottom: 1px solid rgba(255, 255, 255, 0.17);
}

.mobile-user-avatar {
  width: 40px;
  height: 40px;
  flex-shrink: 0;

  border-radius: 50%;
  background: var(--gradient-primary);

  display: flex;
  align-items: center;
  justify-content: center;

  font-weight: 700;
  color: #ffffff !important;
}

.mobile-user-name {
  font-weight: 650;
  color: #ffffff !important;
  font-size: 0.95rem;
}

.mobile-user-email {
  font-size: 0.75rem;
  color: #c4d0d9 !important;
}

/* MOBILE NAVIGATION LINKS */

.mobile-links-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  color: #e0e8ed !important;
  text-decoration: none;

  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);

  font-weight: 550;
  transition: all 0.3s ease;
}

.mobile-nav-link:hover {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.10);
}

.mobile-nav-link-active {
  color: #ffffff !important;
  background: rgba(130, 123, 155, 0.35);
  border: 1px solid rgba(190, 183, 220, 0.25);
  font-weight: 700;
}

.mobile-icon {
  display: flex;
  align-items: center;
  color: #c8d6df;
}

.mobile-nav-link-active .mobile-icon {
  color: #ffffff;
}

/* MOBILE LOGOUT */

.mobile-logout-wrapper {
  padding-top: 1rem;
}

.mobile-logout-btn {
  width: 100%;
  justify-content: center;
}

/* MOBILE GUEST LINKS */

.mobile-guest-links {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 2rem;
}

.mobile-auth-btn {
  width: 100%;
  text-align: center;
}

/* RESPONSIVE */

@media (max-width: 860px) {
  .navbar-desktop {
    display: none;
  }

  .mobile-toggle-btn {
    display: block;
  }
}

@media (max-width: 480px) {
  .navbar-inner {
    height: 64px;
  }

  .logo-text {
    font-size: 1.25rem;
  }

  .mobile-drawer {
    padding: 1.2rem;
  }
}

      `}</style>
    </>
  );
};

export default Navbar;
