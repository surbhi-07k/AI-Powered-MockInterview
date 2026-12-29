
import React, { useEffect, useState } from 'react';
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
  FiShield,
} from 'react-icons/fi';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  const closeMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  // Close drawer with Escape key and prevent background scrolling
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const authLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <FiHome /> },
    { to: '/resume', label: 'Resume', icon: <FiFileText /> },
    { to: '/interview/setup', label: 'Interview', icon: <FiPlayCircle /> },
    { to: '/history', label: 'History', icon: <FiClock /> },
    { to: '/analytics', label: 'Analytics', icon: <FiBarChart2 /> },
    { to: '/readiness', label: 'Readiness', icon: <FiTarget /> },
    { to: '/readiness-history', label: 'Readiness History', icon: <FiClock /> },
    { to: '/recruiter-simulator', label: 'Recruiter Simulator', icon: <FiPlayCircle /> },
    { to: '/challenge-arena', label: 'Challenge Arena', icon: <FiTarget /> },
    { to: '/security', label: 'Security', icon: <FiShield /> },
    { to: '/mentor-feedback', label: 'Mentor Feedback', icon: <FiFileText /> },
  ];

  if (
    user?.role === 'Administrator' ||
    user?.role === 'Mentor'
  ) {
    authLinks.push({
      to: '/workspace',
      label:
        user.role === 'Administrator'
          ? 'Admin Console'
          : 'Mentor Workspace',
      icon: <FiShield />,
    });
  }

  return (
    <>
      <nav className="navbar-container">
        <div className="navbar-inner container">

          {/* LOGO */}
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="navbar-logo"
            onClick={closeMenu}
          >
            <span className="logo-emoji">🧠</span>
            <span className="logo-text gradient-text">
              InterviewAI
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="navbar-desktop">

            {isAuthenticated ? (
              <>
                <div className="nav-links">
                  {authLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      title={link.label}
                      className={({ isActive }) =>
                        `nav-link ${
                          isActive ? 'nav-link-active' : ''
                        }`
                      }
                    >
                      <span className="nav-icon">
                        {link.icon}
                      </span>

                      <span>{link.label}</span>
                    </NavLink>
                  ))}
                </div>

                <div className="nav-user-section">
                  <span className="user-greeting">
                    {user?.name
                      ? user.name.split(' ')[0]
                      : 'User'}
                  </span>

                  <button
                    onClick={handleLogout}
                    className="btn-logout"
                    title="Logout"
                  >
                    <FiLogOut />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="guest-links">
                <Link
                  to="/login"
                  className="btn-secondary nav-btn-compact"
                >
                  <FiLogIn />
                  <span>Login</span>
                </Link>

                <Link
                  to="/register"
                  className="btn-primary nav-btn-compact"
                >
                  <FiUserPlus />
                  <span>Get Started</span>
                </Link>
              </div>
            )}

          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen
                ? 'Close navigation menu'
                : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen
              ? <FiX size={25} />
              : <FiMenu size={25} />}
          </button>

        </div>
      </nav>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div
          className="mobile-overlay"
          onClick={closeMenu}
        >
          <aside
            id="mobile-navigation"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            onClick={(e) => e.stopPropagation()}
          >

            {/* DRAWER HEADER */}
            <div className="mobile-drawer-header">

              <Link
                to={isAuthenticated ? '/dashboard' : '/'}
                className="navbar-logo"
                onClick={closeMenu}
              >
                <span className="logo-emoji">🧠</span>

                <span className="logo-text gradient-text">
                  InterviewAI
                </span>
              </Link>

              <button
                className="mobile-close-btn"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <FiX size={24} />
              </button>

            </div>

            {/* DRAWER BODY */}
            <div className="mobile-drawer-body">

              {isAuthenticated ? (
                <>

                  {/* USER INFORMATION */}
                  <div className="mobile-user-info">

                    <div className="mobile-user-avatar">
                      {user?.name
                        ? user.name.charAt(0).toUpperCase()
                        : 'U'}
                    </div>

                    <div className="mobile-user-details">
                      <div className="mobile-user-name">
                        {user?.name || 'User'}
                      </div>

                      <div className="mobile-user-email">
                        {user?.email || ''}
                      </div>

                      <div className="mobile-user-role">
                        {user?.role || 'Student'}
                      </div>
                    </div>

                  </div>

                  {/* NAVIGATION LINKS */}
                  <div className="mobile-links-list">

                    {authLinks.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          `mobile-nav-link ${
                            isActive
                              ? 'mobile-nav-link-active'
                              : ''
                          }`
                        }
                      >
                        <span className="mobile-icon">
                          {link.icon}
                        </span>

                        <span>{link.label}</span>
                      </NavLink>
                    ))}

                  </div>

                  {/* LOGOUT */}
                  <div className="mobile-logout-wrapper">

                    <button
                      onClick={handleLogout}
                      className="btn-danger mobile-logout-btn"
                    >
                      <FiLogOut />
                      <span>Log Out</span>
                    </button>

                  </div>

                </>
              ) : (
                <div className="mobile-guest-links">

                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="btn-secondary mobile-auth-btn"
                  >
                    <FiLogIn />
                    <span>Login</span>
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="btn-primary mobile-auth-btn"
                  >
                    <FiUserPlus />
                    <span>Register</span>
                  </Link>

                </div>
              )}

            </div>

          </aside>
        </div>
      )}

      {/* RESPONSIVE NAVBAR STYLES */}
      <style>{`

        /* ==========================================
           INTERVIEW AI RESPONSIVE NAVBAR
           Dark Slate | Muted Teal | Lavender
        ========================================== */

        .navbar-container {
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          max-width: 100%;

          background: rgba(43, 49, 57, 0.97);

          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);

          border-bottom: 1px solid rgba(255,255,255,0.13);

          box-shadow: 0 5px 20px rgba(20,30,40,0.12);
        }

        .navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 1.25rem;
          min-height: 70px;
          width: 100%;
          min-width: 0;
        }

        /* LOGO */

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.6rem;

          flex-shrink: 0;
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
          white-space: nowrap;
        }

        /* DESKTOP NAVIGATION */

        .navbar-desktop {
          display: flex;
          align-items: center;
          justify-content: flex-end;

          flex: 1;
          min-width: 0;
          gap: 1rem;
        }

        .nav-links {
          display: flex;
          align-items: center;

          flex: 1;
          min-width: 0;
          gap: 0.3rem;

          overflow-x: auto;
          overflow-y: hidden;

          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .nav-links::-webkit-scrollbar {
          display: none;
        }

        .nav-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;

          flex: 0 0 auto;
          white-space: nowrap;

          color: #dce5eb !important;
          text-decoration: none;

          padding: 0.58rem 0.68rem;
          border-radius: var(--radius-sm);

          font-size: 0.86rem;
          font-weight: 550;

          transition: all 0.25s ease;
        }

        .nav-link:hover {
          color: #ffffff !important;
          background: rgba(255,255,255,0.10);
        }

        .nav-link-active {
          color: #ffffff !important;

          background: rgba(130,123,155,0.34);

          border: 1px solid rgba(190,183,220,0.20);

          font-weight: 700;
          box-shadow: 0 4px 14px rgba(20,25,40,0.12);
        }

        .nav-link-active:hover {
          background: rgba(130,123,155,0.44);
        }

        .nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;

          flex-shrink: 0;
          color: #b9cbd5;
          font-size: 1rem;
        }

        .nav-link:hover .nav-icon,
        .nav-link-active .nav-icon {
          color: #ffffff;
        }

        /* USER SECTION */

        .nav-user-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;

          flex-shrink: 0;

          border-left: 1px solid rgba(255,255,255,0.28);
          padding-left: 1rem;
        }

        .user-greeting {
          font-size: 0.85rem;
          color: #e1e8ed !important;
          font-weight: 600;
          white-space: nowrap;
        }

        /* LOGOUT */

        .btn-logout {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;

          background: rgba(189,98,107,0.15);
          color: #ff9ba3 !important;

          border: 1px solid rgba(220,120,130,0.35);

          padding: 0.5rem 0.75rem;
          border-radius: var(--radius-sm);

          font-size: 0.85rem;
          font-weight: 600;

          cursor: pointer;
          white-space: nowrap;

          transition: all 0.25s ease;
        }

        .btn-logout:hover {
          background: rgba(189,98,107,0.30);
          color: #ffffff !important;
          transform: translateY(-1px);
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

        /* HAMBURGER */

        .mobile-toggle-btn {
          display: none;
          align-items: center;
          justify-content: center;

          flex-shrink: 0;

          background: transparent;
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 10px;

          color: #f0f4f7 !important;
          cursor: pointer;

          padding: 0.55rem;
        }

        .mobile-toggle-btn:hover {
          background: rgba(255,255,255,0.10);
          color: #ffffff !important;
        }

        /* MOBILE OVERLAY */

        .mobile-overlay {
          position: fixed;
          inset: 0;
          z-index: 2000;

          display: flex;
          justify-content: flex-end;

          background: rgba(18,25,32,0.68);

          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);

          animation: navbarFadeIn 0.2s ease;
        }

        @keyframes navbarFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* DRAWER */

        .mobile-drawer {
          width: 360px;
          max-width: 88vw;
          height: 100%;
          height: 100dvh;

          display: flex;
          flex-direction: column;

          background: #35414b;

          border-left: 1px solid rgba(255,255,255,0.13);

          box-shadow: -8px 0 30px rgba(20,30,40,0.25);

          animation: navbarSlideIn 0.25s ease;
        }

        @keyframes navbarSlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        /* DRAWER HEADER */

        .mobile-drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;

          flex-shrink: 0;

          padding: 1.2rem 1.25rem;

          border-bottom: 1px solid rgba(255,255,255,0.17);
        }

        .mobile-close-btn {
          display: flex;
          align-items: center;
          justify-content: center;

          background: transparent;
          border: none;

          color: #e5edf2 !important;
          cursor: pointer;
          padding: 0.4rem;
        }

        .mobile-close-btn:hover {
          color: #ffffff !important;
        }

        /* DRAWER BODY */

        .mobile-drawer-body {
          flex: 1;
          min-height: 0;

          display: flex;
          flex-direction: column;

          overflow-y: auto;
          overscroll-behavior: contain;

          padding: 1.25rem;
        }

        /* USER INFO */

        .mobile-user-info {
          display: flex;
          align-items: center;
          gap: 0.8rem;

          flex-shrink: 0;

          margin-bottom: 1.25rem;
          padding-bottom: 1.2rem;

          border-bottom: 1px solid rgba(255,255,255,0.17);
        }

        .mobile-user-avatar {
          width: 44px;
          height: 44px;

          flex-shrink: 0;

          border-radius: 50%;

          background: var(--gradient-primary);

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 1.1rem;
          font-weight: 700;

          color: #ffffff !important;
        }

        .mobile-user-details {
          min-width: 0;
          overflow: hidden;
        }

        .mobile-user-name {
          font-weight: 650;
          color: #ffffff !important;
          font-size: 0.95rem;
        }

        .mobile-user-email {
          font-size: 0.75rem;
          color: #c4d0d9 !important;
          overflow-wrap: anywhere;
        }

        .mobile-user-role {
          display: inline-block;

          margin-top: 0.35rem;
          padding: 0.2rem 0.55rem;

          border-radius: 20px;

          background: rgba(160,180,190,0.16);
          color: #dce8ed;

          font-size: 0.7rem;
          font-weight: 600;
        }

        /* MOBILE LINKS */

        .mobile-links-list {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 0.8rem;

          color: #e0e8ed !important;
          text-decoration: none;

          padding: 0.8rem 0.95rem;
          border-radius: var(--radius-md);

          font-size: 0.9rem;
          font-weight: 550;

          transition: all 0.25s ease;
        }

        .mobile-nav-link:hover {
          color: #ffffff !important;
          background: rgba(255,255,255,0.10);
        }

        .mobile-nav-link-active {
          color: #ffffff !important;

          background: rgba(130,123,155,0.35);

          border: 1px solid rgba(190,183,220,0.25);

          font-weight: 700;
        }

        .mobile-icon {
          display: flex;
          align-items: center;
          justify-content: center;

          flex-shrink: 0;

          color: #c8d6df;
          font-size: 1.05rem;
        }

        .mobile-nav-link-active .mobile-icon {
          color: #ffffff;
        }

        /* MOBILE LOGOUT */

        .mobile-logout-wrapper {
          flex-shrink: 0;
          margin-top: auto;
          padding-top: 1.25rem;
        }

        .mobile-logout-btn {
          width: 100%;

          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;

          padding: 0.8rem;
          cursor: pointer;
        }

        /* GUEST MOBILE LINKS */

        .mobile-guest-links {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1rem;
        }

        .mobile-auth-btn {
          width: 100%;

          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;

          text-decoration: none;
          padding: 0.85rem;
        }

        /* TABLET AND SMALL LAPTOP */

        @media (max-width: 1250px) {
          .navbar-desktop {
            display: none;
          }

          .mobile-toggle-btn {
            display: flex;
          }
        }

        /* SMALL MOBILE */

        @media (max-width: 480px) {
          .navbar-inner {
            min-height: 62px;
          }

          .logo-text {
            font-size: 1.25rem;
          }

          .logo-emoji {
            font-size: 1.45rem;
          }

          .mobile-drawer {
            width: 100%;
            max-width: 100%;
            border-left: none;
          }

          .mobile-drawer-header {
            padding: 1rem;
          }

          .mobile-drawer-body {
            padding: 1rem;
          }
        }

        /* REDUCED MOTION ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {
          .mobile-overlay,
          .mobile-drawer {
            animation: none;
          }

          .nav-link,
          .mobile-nav-link {
            transition: none;
          }
        }

      `}</style>
    </>
  );
};

export default Navbar;
