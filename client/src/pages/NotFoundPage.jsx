import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Building2, BookOpen } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '75vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 1.25rem', textAlign: 'center' }} className="page-fade-in">
      <div style={{ marginBottom: '1.25rem' }}>
        <span
          style={{
            fontSize: 'clamp(5rem, 12vw, 7.5rem)',
            fontWeight: 800,
            lineHeight: 1,
            color: 'rgba(26,39,68,0.06)',
            WebkitTextStroke: '2px rgba(26,39,68,0.18)',
            userSelect: 'none',
          }}
          aria-hidden="true"
        >
          404
        </span>
      </div>

      <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', marginBottom: '0.625rem' }}>
        Page Not Found
      </h1>
      <p style={{ fontSize: '0.9375rem', color: 'var(--text-500)', maxWidth: 380, marginBottom: '2rem', lineHeight: 1.65 }}>
        The placement resource or page you're looking for doesn't exist or has been moved.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
        <Link to="/home" className="btn btn-navy">
          <Home style={{ width: 16, height: 16 }} aria-hidden="true" />
          <span>Return Home</span>
        </Link>
        <Link to="/companies" className="btn btn-outline" style={{ background: '#fff' }}>
          <Building2 style={{ width: 16, height: 16 }} aria-hidden="true" />
          <span>Browse Companies</span>
        </Link>
        <Link to="/learning-material" className="btn btn-outline" style={{ background: '#fff' }}>
          <BookOpen style={{ width: 16, height: 16 }} aria-hidden="true" />
          <span>View Resources</span>
        </Link>
      </div>
    </div>
  );
};
