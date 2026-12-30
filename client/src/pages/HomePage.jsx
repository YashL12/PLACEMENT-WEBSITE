import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, Building2, BookOpen, ArrowRight,
  HelpCircle, GraduationCap, Users, Code2,
  ChevronRight, FileText,
} from 'lucide-react';
import { api } from '../services/api';
import { CompanyCard } from '../components/CompanyCard';
import { CompanyCardSkeleton } from '../components/CompanyCardSkeleton';
import { tracker } from '../services/tracker';

const PRIORITY_COMPANIES = ['Kevit', 'TSS', 'RKIT', 'TatvaSoft', 'eSparkBiz', 'Gateway', 'GN Websoft', 'Argusoft'];

const FEATURES = [
  {
    icon: Code2,
    color: '#2563eb',
    bg: '#eff6ff',
    title: 'DSA & SQL Practice',
    desc: 'Curated placement coding questions from real GECR recruiter drives. Solve on verified platforms.',
    href: '/practice',
    cta: 'Start Practicing',
  },
  {
    icon: Building2,
    color: '#1a2744',
    bg: '#f0f4ff',
    title: 'Company Directory',
    desc: 'Priority-ordered recruiting companies across 2024, 2025 & Report – 2026 with interview timelines.',
    href: '/companies',
    cta: 'Browse Companies',
  },
  {
    icon: HelpCircle,
    color: '#7c3aed',
    bg: '#f5f3ff',
    title: 'Interview Questions',
    desc: '1,400+ real coding problems, MCQs, and HR questions from GECR Computer Dept students.',
    href: '/companies',
    cta: 'Explore Questions',
  },
  {
    icon: BookOpen,
    color: '#16a34a',
    bg: '#f0fdf4',
    title: 'Study Resources',
    desc: 'Curated DSA cheatsheets, OS & DBMS guides, aptitude prep sheets and company-specific materials.',
    href: '/learning-material',
    cta: 'View Resources',
  },
];

export const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredCompanies, setFeaturedCompanies] = useState([]);
  const [stats, setStats] = useState({
    companiesCount: 26,
    experiencesCount: 76,
    questionsCount: 1426,
    codingQuestionsCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [statsRes, compRes] = await Promise.all([
          api.getPublicStats().catch(() => ({ success: false })),
          api.getCompanies({ limit: 6 }).catch(() => ({ success: false })),
        ]);
        if (statsRes.success && statsRes.data) {
          setStats({
            companiesCount: statsRes.data.companiesCount || 26,
            experiencesCount: statsRes.data.experiencesCount || 76,
            questionsCount: statsRes.data.questionsCount || 1426,
            codingQuestionsCount: statsRes.data.codingQuestionsCount || 0,
          });
        }
        if (compRes.success && compRes.data?.companies) {
          setFeaturedCompanies(compRes.data.companies);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      tracker.trackSearch(query, 'companies');
      navigate(`/companies?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/companies');
    }
  };

  const STATS = [
    { value: stats.companiesCount,          label: 'Recruiting Companies',       icon: Building2, color: '#1a2744', bg: '#f0f4ff' },
    { value: stats.experiencesCount,        label: 'Interview Experiences',      icon: FileText,  color: '#7c3aed', bg: '#f5f3ff' },
    { value: `${stats.questionsCount}+`,    label: 'Interview Questions',        icon: HelpCircle,color: '#0369a1', bg: '#f0f9ff' },
    { value: `${stats.codingQuestionsCount}+`, label: 'Practice Problems',       icon: Code2,     color: '#16a34a', bg: '#f0fdf4' },
  ];

  return (
    <div style={{ background: 'var(--bg-page)', flex: 1 }}>

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="hero-section">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>

            {/* Eyebrow badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.3rem 0.875rem', borderRadius: 999,
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)',
              color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem', fontWeight: 600,
              marginBottom: '1.5rem',
              letterSpacing: '0.03em',
            }}>
              <GraduationCap style={{ width: 14, height: 14, color: '#f59e0b' }} />
              GEC Rajkot · Computer Engineering Dept
            </div>

            {/* Headline */}
            <h1 style={{
              fontSize: 'clamp(1.875rem, 5vw, 3rem)',
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              marginBottom: '1.125rem',
            }}>
              Crack Your Campus Placement{' '}
              <span style={{ color: '#f59e0b' }}>with Real Experiences</span>
            </h1>

            {/* Subtext */}
            <p style={{
              fontSize: 'clamp(0.9rem, 2vw, 1.0625rem)',
              color: 'rgba(255,255,255,0.65)',
              lineHeight: 1.75,
              marginBottom: '2.25rem',
              maxWidth: 560,
              margin: '0 auto 2.25rem',
            }}>
              Authentic round-by-round interview questions, selection processes, and preparation
              resources from seniors across <strong style={{ color: 'rgba(255,255,255,0.85)' }}>2024, 2025 & Report – 2026</strong>.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch}>
              <div
                className="search-bar"
                style={{ marginBottom: '1.25rem', maxWidth: 540, margin: '0 auto 1.25rem' }}
              >
                <Search style={{ width: 17, height: 17, color: 'var(--text-400)', flexShrink: 0, marginRight: '0.5rem' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search companies — Kevit, TSS, RKIT, TatvaSoft..."
                />
                <button
                  type="submit"
                  className="btn btn-navy btn-sm"
                  style={{ flexShrink: 0 }}
                >
                  Search
                </button>
              </div>
            </form>

            {/* Priority company quick-links */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>Top Recruiters:</span>
              {PRIORITY_COMPANIES.map(name => (
                <Link
                  key={name}
                  to={`/companies?search=${encodeURIComponent(name)}`}
                  style={{
                    padding: '0.2rem 0.65rem',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: 'rgba(255,255,255,0.72)',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(245,158,11,0.18)'; e.currentTarget.style.borderColor = 'rgba(245,158,11,0.4)'; e.currentTarget.style.color = '#f59e0b'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'; e.currentTarget.style.color = 'rgba(255,255,255,0.72)'; }}
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ──────────────────────────────────────────────── */}
      <section className="stats-strip">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0',
            }}
            className="stats-strip-grid"
          >
            {STATS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={i} className="stat-item" style={{ borderRight: i < 3 ? '1px solid var(--border-light)' : 'none' }}>
                  <div className="stat-icon-wrap" style={{ background: s.bg }}>
                    <Icon style={{ width: 20, height: 20, color: s.color }} />
                  </div>
                  <div>
                    <div className="stat-value">{loading ? '—' : s.value}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <style>{`
            @media (min-width: 640px) {
              .stats-strip-grid { grid-template-columns: repeat(4, 1fr) !important; }
              .stat-item:first-child { border-left: none; }
              .stat-item { border-right: 1px solid var(--border-light) !important; }
              .stat-item:last-child { border-right: none !important; }
            }
            @media (max-width: 639px) {
              .stat-item { border-right: none !important; border-bottom: 1px solid var(--border-light); }
              .stat-item:nth-child(odd) { border-right: 1px solid var(--border-light) !important; }
              .stat-item:last-child, .stat-item:nth-last-child(2):nth-child(odd) { border-bottom: none; }
            }
          `}</style>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────── */}
      <section style={{ padding: '3.5rem 0', background: 'var(--bg-page)' }}>
        <div className="container">
          <div style={{ marginBottom: '2.5rem' }}>
            <div className="section-label">What's inside</div>
            <h2 className="section-title">Everything You Need to Prepare</h2>
            <span className="section-divider" />
            <p className="section-subtitle" style={{ marginTop: '0.875rem' }}>
              Structured, verified content collected directly from GECR campus interview rounds.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.125rem' }} className="features-grid">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  style={{
                    background: '#fff',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--r-xl)',
                    padding: '1.625rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.875rem',
                    transition: 'all 0.22s ease',
                    cursor: 'pointer',
                  }}
                  onClick={() => navigate(f.href)}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = f.color + '40';
                    e.currentTarget.style.boxShadow = `0 8px 24px ${f.color}12`;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border-light)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  <div style={{
                    width: 42, height: 42, borderRadius: 10,
                    background: f.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon style={{ width: 21, height: 21, color: f.color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-900)', marginBottom: '0.375rem' }}>
                      {f.title}
                    </h3>
                    <p style={{ fontSize: '0.8375rem', color: 'var(--text-500)', lineHeight: 1.65 }}>
                      {f.desc}
                    </p>
                  </div>
                  <Link
                    to={f.href}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                      fontSize: '0.8125rem', fontWeight: 700, color: f.color,
                      textDecoration: 'none',
                    }}
                    onClick={e => e.stopPropagation()}
                  >
                    {f.cta} <ArrowRight style={{ width: 13, height: 13 }} />
                  </Link>
                </div>
              );
            })}
          </div>
          <style>{`
            @media (min-width: 640px)  { .features-grid { grid-template-columns: repeat(2, 1fr) !important; } }
            @media (min-width: 1024px) { .features-grid { grid-template-columns: repeat(4, 1fr) !important; } }
          `}</style>
        </div>
      </section>

      {/* ── FEATURED COMPANIES ────────────────────────────────────────── */}
      <section style={{ padding: '3.5rem 0', background: '#fff', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <div className="section-label">Featured recruiter drives</div>
              <h2 className="section-title">Top Recruiting Companies</h2>
              <span className="section-divider" />
            </div>
            <Link
              to="/companies"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                fontSize: '0.875rem', fontWeight: 600, color: 'var(--blue)',
                textDecoration: 'none',
              }}
            >
              Browse all {stats.companiesCount} companies <ArrowRight style={{ width: 14, height: 14 }} />
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.125rem' }} className="companies-grid">
              {[1,2,3,4,5,6].map(i => <CompanyCardSkeleton key={i} />)}
            </div>
          ) : featuredCompanies.length > 0 ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.125rem' }} className="companies-grid">
                {featuredCompanies.map(c => <CompanyCard key={c._id} company={c} />)}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link to="/companies" className="btn btn-navy">
                  View All {stats.companiesCount} Companies
                  <ChevronRight style={{ width: 15, height: 15 }} />
                </Link>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-400)', fontSize: '0.875rem' }}>
              No companies found in database.
            </div>
          )}
          <style>{`
            @media (min-width: 640px)  { .companies-grid { grid-template-columns: repeat(2, 1fr) !important; } }
            @media (min-width: 1024px) { .companies-grid { grid-template-columns: repeat(3, 1fr) !important; } }
          `}</style>
        </div>
      </section>

      {/* ── SECONDARY LINKS ───────────────────────────────────────────── */}
      <section style={{ padding: '3rem 0 4rem', background: 'var(--bg-page)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1rem' }} className="links-grid">
            {/* Alumni */}
            <Link
              to="/alumni"
              style={{
                display: 'flex', alignItems: 'flex-start', gap: '1rem',
                padding: '1.5rem', borderRadius: 'var(--r-xl)',
                background: '#fff', border: '1px solid var(--border-light)',
                textDecoration: 'none', color: 'inherit',
                transition: 'all 0.2s',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.borderColor = '#c4b5fd'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users style={{ width: 21, height: 21, color: '#7c3aed' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-900)', marginBottom: '0.375rem' }}>Alumni Network</h3>
                <p style={{ fontSize: '0.8375rem', color: 'var(--text-500)', lineHeight: 1.65, marginBottom: '0.75rem' }}>
                  Connect with GECR Computer Dept graduates at top companies for mentorship.
                </p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8125rem', fontWeight: 700, color: '#7c3aed' }}>
                  Browse Alumni <ArrowRight style={{ width: 13, height: 13 }} />
                </span>
              </div>
            </Link>

            {/* Resources */}
            <Link
              to="/learning-material"
              style={{
                display: 'flex', alignItems: 'flex-start', gap: '1rem',
                padding: '1.5rem', borderRadius: 'var(--r-xl)',
                background: '#fff', border: '1px solid var(--border-light)',
                textDecoration: 'none', color: 'inherit',
                transition: 'all 0.2s',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.borderColor = '#86efac'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BookOpen style={{ width: 21, height: 21, color: '#16a34a' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-900)', marginBottom: '0.375rem' }}>Preparation Resources</h3>
                <p style={{ fontSize: '0.8375rem', color: 'var(--text-500)', lineHeight: 1.65, marginBottom: '0.75rem' }}>
                  Download DSA sheets, aptitude guides, OS/DBMS notes, and SQL prep sets.
                </p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8125rem', fontWeight: 700, color: '#16a34a' }}>
                  View Resources <ArrowRight style={{ width: 13, height: 13 }} />
                </span>
              </div>
            </Link>
          </div>
          <style>{`
            @media (min-width: 768px) { .links-grid { grid-template-columns: repeat(2, 1fr) !important; } }
          `}</style>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
