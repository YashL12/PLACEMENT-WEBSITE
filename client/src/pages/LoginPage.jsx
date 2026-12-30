import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Lock,
  User,
  AlertCircle,
  ArrowRight,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAdminWhatsAppUrl } from '../config/contact';

export const LoginPage = () => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isAuthenticated, isAdmin, mustChangePassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;
  const whatsappUrl = getAdminWhatsAppUrl();

  useEffect(() => {
    if (!isAuthenticated) return;
    if (mustChangePassword) {
      navigate('/change-password', { replace: true });
      return;
    }
    if (isAdmin) {
      navigate(from && from.startsWith('/admin') ? from : '/admin/dashboard', { replace: true });
    } else {
      navigate(from && !from.startsWith('/admin') && from !== '/' ? from : '/home', { replace: true });
    }
  }, [isAuthenticated, isAdmin, mustChangePassword, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!loginId.trim() || !password) {
      setError('Please enter your Login ID and password');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await login(loginId.trim(), password);
      const loggedIn = res?.data;

      if (loggedIn?.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else if (loggedIn?.role === 'admin') {
        navigate(from && from.startsWith('/admin') ? from : '/admin/dashboard', { replace: true });
      } else {
        navigate(from && !from.startsWith('/admin') && from !== '/' ? from : '/home', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid login credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background: 'var(--bg-page)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
      className="page-fade-in"
    >
      {/* Main Centered Login Card */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2.5rem 1.25rem',
        }}
      >
        <div
          className="card"
          style={{
            width: '100%',
            maxWidth: 440,
            padding: '2.25rem 2rem',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {/* Branding */}
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 'var(--r-xl)',
                background: '#fff',
                padding: 8,
                border: '1px solid var(--border-light)',
                boxShadow: 'var(--shadow-xs)',
                margin: '0 auto 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src="/gecr-logo.png"
                alt="GECR Placement Sarthi Logo"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            <span className="section-label" style={{ display: 'block', marginBottom: '0.25rem' }}>
              GECR Placement Sarthi
            </span>
            <h1
              style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                color: 'var(--text-900)',
                letterSpacing: '-0.025em',
              }}
            >
              Sign In to Continue
            </h1>
            <p
              style={{
                fontSize: '0.8125rem',
                color: 'var(--text-500)',
                marginTop: '0.35rem',
                lineHeight: 1.55,
              }}
            >
              Your account is provided by the website administrator. Sign in with your email, mobile number, or enrollment number.
            </p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.25rem', fontSize: '0.8125rem' }}>
              <AlertCircle style={{ width: 16, height: 16, flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="loginId" className="form-label">
                Login ID (Email / Mobile Number / Enrollment Number)
              </label>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    pointerEvents: 'none',
                    color: 'var(--text-400)',
                  }}
                >
                  <User style={{ width: 16, height: 16 }} />
                </div>
                <input
                  id="loginId"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Email, mobile number, or enrollment no."
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="loginPassword" className="form-label">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    pointerEvents: 'none',
                    color: 'var(--text-400)',
                  }}
                >
                  <Lock style={{ width: 16, height: 16 }} />
                </div>
                <input
                  id="loginPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-navy"
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: '0.375rem',
                padding: '0.7rem 1.25rem',
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight style={{ width: 16, height: 16 }} />
                </>
              )}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.375rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              fontSize: '0.75rem',
              color: 'var(--text-400)',
            }}
          >
            <ShieldCheck style={{ width: 14, height: 14 }} />
            <span>Contact the website administrator for login credentials.</span>
          </div>
        </div>
      </main>

      {/* Login Page Footer with WhatsApp Contact */}
      <footer
        style={{
          background: '#fff',
          borderTop: '1px solid var(--border-light)',
          padding: '1.25rem 1.25rem',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-900)' }}>
            Don&apos;t have credentials or forgot your password?
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-500)' }}>
            Contact Admin for your login credentials.
          </p>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
              style={{ marginTop: '0.25rem' }}
            >
              <MessageCircle style={{ width: 16, height: 16 }} aria-hidden="true" />
              <span>Contact Admin on WhatsApp</span>
            </a>
          ) : (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-400)' }}>
              Contact Admin on WhatsApp (Number not configured)
            </span>
          )}
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;
