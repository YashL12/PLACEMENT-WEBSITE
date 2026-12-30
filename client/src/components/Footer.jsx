import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, BookOpen, Users, Shield, Home, Code2, Heart, ExternalLink, GraduationCap } from 'lucide-react';
import { PrivacyDialog } from './PrivacyDialog';

const QUICK_LINKS = [
  { label: 'Home',              path: '/',                  icon: Home },
  { label: 'Company Directory', path: '/companies',          icon: Building2 },
  { label: 'Practice Hub',      path: '/practice',           icon: Code2 },
  { label: 'Alumni Network',    path: '/alumni',             icon: Users },
  { label: 'Resources',         path: '/learning-material',  icon: BookOpen },
];

const WHATSAPP_URL = `https://wa.me/916351521549?text=${encodeURIComponent('Hi Yash, I have a question about GECRPlacement.')}`;

export const Footer = () => {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const year = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-inner">
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2.5rem' }}
          className="footer-grid"
        >
          {/* Brand column */}
          <div style={{ maxWidth: 360 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
              <div style={{
                width: 34, height: 34, borderRadius: 9,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <img src="/gecr-logo.png" alt="GECR" width="20" height="20" style={{ objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
                  GECR<span style={{ color: '#f59e0b' }}>Placement</span>
                </div>
                <div style={{ fontSize: '0.65rem', color: '#475569', marginTop: 1 }}>
                  Government Engineering College, Rajkot
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: '#475569', marginBottom: '1rem' }}>
              An independent student-driven platform for campus placement preparation at GEC Rajkot, Computer Engineering Department.
            </p>

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.3rem 0.7rem', borderRadius: 6,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              fontSize: '0.75rem', color: '#475569',
            }}>
              <GraduationCap style={{ width: 12, height: 12, color: '#f59e0b', flexShrink: 0 }} />
              <span>Independent initiative · Computer Dept, GECR</span>
            </div>
          </div>

          {/* Navigate */}
          <div>
            <h3 className="footer-heading">Navigate</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {QUICK_LINKS.map(({ label, path, icon: Icon }) => (
                <li key={path}>
                  <Link
                    to={path}
                    className="footer-link"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <Icon style={{ width: 13, height: 13, flexShrink: 0 }} />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/admin/login" className="footer-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#374151' }}>
                  <Shield style={{ width: 13, height: 13, flexShrink: 0 }} />
                  <span>Admin Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="footer-heading">Contact & Support</h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: '#475569', marginBottom: '1rem' }}>
              Questions, suggestions, or feedback? Reach out directly.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <span>Chat on WhatsApp</span>
              <ExternalLink style={{ width: 11, height: 11, opacity: 0.7 }} />
            </a>
          </div>
        </div>

        <style>{`
          @media (min-width: 768px) {
            .footer-grid { grid-template-columns: 2fr 1fr 1fr !important; }
          }
        `}</style>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: '2.5rem', paddingTop: '1.25rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <p style={{ fontSize: '0.75rem', color: '#374151', margin: 0 }}>
                © {year} GECRPlacement. Independent student initiative.
              </p>
              <button
                onClick={() => setPrivacyOpen(true)}
                style={{
                  background: 'none', border: 'none', padding: 0,
                  fontSize: '0.72rem', color: '#374151', cursor: 'pointer',
                  textDecoration: 'underline',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#64748b'}
                onMouseLeave={e => e.currentTarget.style.color = '#374151'}
              >
                Privacy & Analytics
              </button>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#374151', display: 'flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
              <span>Built with</span>
              <Heart style={{ width: 11, height: 11, color: '#f87171', fill: '#f87171' }} />
              <span>by <strong style={{ color: '#64748b' }}>Yash Lakhani</strong></span>
            </p>
          </div>
        </div>
      </div>

      <PrivacyDialog isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </footer>
  );
};

export default Footer;
