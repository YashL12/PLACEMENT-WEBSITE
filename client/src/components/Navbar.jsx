import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Building2, BookOpen, Users, ShieldCheck, Menu, X,
  LogOut, Home, Code2, Activity, LogIn, KeyRound, User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home',      path: '/home',              icon: Home },
  { label: 'Companies', path: '/companies',          icon: Building2 },
  { label: 'Practice',  path: '/practice',           icon: Code2 },
  { label: 'Alumni',    path: '/alumni',             icon: Users },
  { label: 'Resources', path: '/learning-material',  icon: BookOpen },
];

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (path) => {
    if (path === '/home') return location.pathname === '/home' || location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className={`navbar${scrolled ? ' scrolled' : ''}`} role="banner">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/home" className="nav-brand" aria-label="GECRPlacement – Home">
          <div className="nav-brand-logo">
            <img src="/gecr-logo.png" alt="GECR" width="20" height="20" style={{ objectFit: 'contain' }} loading="eager" />
          </div>
          <span className="nav-brand-name">
            GECR<span>Placement</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="nav-links" role="navigation" aria-label="Main navigation">
          {NAV_LINKS.map(({ label, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                className={`nav-link${active ? ' active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right */}
        <div className="nav-right">
          {isAuthenticated ? (
            isAdmin ? (
              <>
                <Link
                  to="/admin/analytics"
                  className={`nav-link${location.pathname === '/admin/analytics' ? ' active' : ''}`}
                  title="Visitor Analytics"
                >
                  <Activity style={{ width: 14, height: 14, color: '#34d399' }} />
                  <span>Analytics</span>
                </Link>
                <Link
                  to="/admin/dashboard"
                  className={`nav-link${location.pathname.startsWith('/admin') && location.pathname !== '/admin/analytics' ? ' active' : ''}`}
                  aria-label="Admin dashboard"
                >
                  <ShieldCheck style={{ width: 14, height: 14 }} />
                  <span>Admin</span>
                </Link>
                <button onClick={logout} className="btn-icon" aria-label="Logout" title="Logout">
                  <LogOut style={{ width: 15, height: 15 }} />
                </button>
              </>
            ) : (
              <>
                <span
                  className="nav-link"
                  style={{ cursor: 'default', color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}
                  title={user?.email || user?.enrollmentNumber || user?.mobile || ''}
                >
                  <UserIcon style={{ width: 14, height: 14, color: 'var(--amber-light)' }} />
                  <span>{user?.fullName || 'Student'}</span>
                </span>
                <Link
                  to="/change-password"
                  className={`nav-link${location.pathname === '/change-password' ? ' active' : ''}`}
                  title="Change Password"
                >
                  <KeyRound style={{ width: 14, height: 14 }} />
                  <span>Password</span>
                </Link>
                <button onClick={logout} className="btn-icon" aria-label="Logout" title="Logout">
                  <LogOut style={{ width: 15, height: 15 }} />
                </button>
              </>
            )
          ) : (
            <Link to="/login" className="nav-admin-btn" aria-label="Sign In">
              <LogIn style={{ width: 13, height: 13 }} />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="nav-hamburger"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          {mobileOpen ? <X style={{ width: 18, height: 18 }} /> : <Menu style={{ width: 18, height: 18 }} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-nav"
        className="nav-mobile"
        role="navigation"
        aria-label="Mobile navigation"
        style={{ maxHeight: mobileOpen ? '520px' : '0', opacity: mobileOpen ? 1 : 0 }}
      >
        <div className="nav-mobile-inner">
          {NAV_LINKS.map(({ label, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                className={`nav-mobile-link${active ? ' active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <div className="nav-mobile-icon">
                  <Icon style={{ width: 15, height: 15, color: active ? '#60a5fa' : 'rgba(255,255,255,0.55)' }} />
                </div>
                <span>{label}</span>
              </Link>
            );
          })}

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
            {isAuthenticated ? (
              <>
                {isAdmin ? (
                  <>
                    <Link to="/admin/analytics" className="nav-mobile-link">
                      <div className="nav-mobile-icon">
                        <Activity style={{ width: 15, height: 15, color: '#34d399' }} />
                      </div>
                      <span>Visitor Analytics</span>
                    </Link>
                    <Link to="/admin/dashboard" className="nav-mobile-link">
                      <div className="nav-mobile-icon">
                        <ShieldCheck style={{ width: 15, height: 15, color: 'rgba(255,255,255,0.55)' }} />
                      </div>
                      <span>Admin Dashboard</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/change-password" className="nav-mobile-link">
                      <div className="nav-mobile-icon">
                        <KeyRound style={{ width: 15, height: 15, color: 'var(--amber-light)' }} />
                      </div>
                      <span>Change Password ({user?.fullName || 'Student'})</span>
                    </Link>
                  </>
                )}
                <button
                  onClick={() => { logout(); setMobileOpen(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.65rem 0.875rem', borderRadius: '12px',
                    fontSize: '0.875rem', fontWeight: 500, color: '#fca5a5',
                    background: 'none', border: 'none', cursor: 'pointer', width: '100%',
                  }}
                >
                  <div className="nav-mobile-icon" style={{ background: 'rgba(239,68,68,0.15)' }}>
                    <LogOut style={{ width: 15, height: 15, color: '#fca5a5' }} />
                  </div>
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link to="/login" className="nav-mobile-link">
                <div className="nav-mobile-icon">
                  <LogIn style={{ width: 15, height: 15, color: 'var(--amber-light)' }} />
                </div>
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
