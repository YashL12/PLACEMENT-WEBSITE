import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2, Database, ArrowRight,
  Layers, Star, ExternalLink,
} from 'lucide-react';
import { api } from '../services/api';

const DSA_TOPICS = [
  { label: 'Arrays',                     color: '#1e40af', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Strings',                    color: '#5b21b6', bg: '#f5f3ff', border: '#ddd6fe' },
  { label: 'Linked Lists',               color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { label: 'Stacks and Queues',          color: '#166534', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Trees',                      color: '#92400e', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Graphs',                     color: '#991b1b', bg: '#fef2f2', border: '#fecaca' },
  { label: 'Dynamic Programming',        color: '#5b21b6', bg: '#f5f3ff', border: '#ddd6fe' },
  { label: 'Recursion and Backtracking', color: '#166534', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Binary Search',              color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { label: 'Hashing',                    color: '#92400e', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Two Pointers',               color: '#1e40af', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Heaps and Priority Queues',  color: '#5b21b6', bg: '#f5f3ff', border: '#ddd6fe' },
];

const SQL_TOPICS = [
  { label: 'SELECT and Filtering',  color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { label: 'Joins',                 color: '#5b21b6', bg: '#f5f3ff', border: '#ddd6fe' },
  { label: 'GROUP BY and HAVING',   color: '#166534', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Window Functions',      color: '#92400e', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Subqueries',            color: '#991b1b', bg: '#fef2f2', border: '#fecaca' },
  { label: 'Duplicate Detection',   color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { label: 'Date and Time Queries', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { label: 'Data Modification',     color: '#92400e', bg: '#fffbeb', border: '#fde68a' },
];

export const PracticePage = () => {
  const [meta, setMeta] = useState({ totalCount: 0, codingCount: 0, sqlCount: 0, platforms: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCodingMeta()
      .then(res => { if (res.success && res.data) setMeta(res.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }} className="page-fade-in">
      {/* Page Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-light)', padding: '2.25rem 0 1.875rem' }}>
        <div className="container">
          <div className="section-eyebrow" style={{ marginBottom: '0.75rem' }}>
            <Code2 style={{ width: 12, height: 12 }} />
            Practice Arena
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
            Coding Practice Directory
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-500)', maxWidth: 640, lineHeight: 1.65 }}>
            Curated placement questions from real GECR campus drives across 2024, 2025, and Report – 2026.
            Solve on LeetCode, GeeksforGeeks, HackerRank, and more.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '2.25rem 1.25rem 3.5rem' }}>
        {/* Stats Row */}
        {!loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.875rem', marginBottom: '2.25rem' }} className="practice-stats">
            {[
              { value: meta.totalCount, label: 'Total Questions', icon: Layers, color: 'var(--navy)', bg: 'rgba(26,39,68,0.06)' },
              { value: meta.codingCount, label: 'DSA Questions', icon: Code2, color: 'var(--dsa-color)', bg: 'var(--dsa-bg)' },
              { value: meta.sqlCount, label: 'SQL Questions', icon: Database, color: 'var(--sql-color)', bg: 'var(--sql-bg)' },
              { value: (meta.platforms || []).length, label: 'Platforms', icon: Star, color: 'var(--amber)', bg: 'var(--amber-bg)' },
            ].map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={i} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  <div style={{ width: 42, height: 42, borderRadius: 'var(--r-lg)', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon style={{ width: 19, height: 19, color: s.color }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-900)', lineHeight: 1, letterSpacing: '-0.04em' }}>
                      {s.value || '—'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-500)', fontWeight: 500, marginTop: 3 }}>{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Dual Category Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.5rem', marginBottom: '2rem' }} className="category-cards">
          {/* DSA */}
          <div className="practice-track-card">
            <div className="practice-track-header" style={{ borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  <div style={{ width: 50, height: 50, borderRadius: 'var(--r-xl)', background: 'var(--dsa-bg)', border: '1px solid var(--dsa-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Code2 style={{ width: 24, height: 24, color: 'var(--dsa-color)' }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.1875rem', fontWeight: 800, color: 'var(--text-900)', margin: 0 }}>Data Structures &amp; Algorithms</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
                      <span className="badge badge-purple">{meta.codingCount} questions</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-400)' }}>·</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-500)' }}>Arrays · Trees · Graphs · DP</span>
                    </div>
                  </div>
                </div>
                <Link to="/practice/dsa" className="btn btn-navy btn-sm">
                  Practice DSA <ArrowRight style={{ width: 13, height: 13 }} />
                </Link>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-500)', lineHeight: 1.65, margin: 0 }}>
                Comprehensive DSA problem set covering all essential patterns asked in campus interviews.
                Includes verified PYQs tagged to specific recruiting companies.
              </p>
            </div>
            <div className="practice-track-body" style={{ paddingTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {DSA_TOPICS.map(t => (
                <Link
                  key={t.label}
                  to={`/practice/dsa?topic=${encodeURIComponent(t.label)}`}
                  className="badge"
                  style={{
                    background: t.bg,
                    color: t.color,
                    borderColor: t.border,
                    textDecoration: 'none',
                    padding: '0.25rem 0.65rem',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  {t.label}
                </Link>
              ))}
              <Link
                to="/practice/dsa"
                className="badge badge-gray"
                style={{ textDecoration: 'none', padding: '0.25rem 0.65rem', fontSize: '0.75rem', fontWeight: 600 }}
              >
                +More
              </Link>
            </div>
          </div>

          {/* SQL */}
          <div className="practice-track-card">
            <div className="practice-track-header" style={{ borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  <div style={{ width: 50, height: 50, borderRadius: 'var(--r-xl)', background: 'var(--sql-bg)', border: '1px solid var(--sql-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Database style={{ width: 24, height: 24, color: 'var(--sql-color)' }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.1875rem', fontWeight: 800, color: 'var(--text-900)', margin: 0 }}>SQL Practice</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
                      <span className="badge badge-sky">{meta.sqlCount} questions</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-400)' }}>·</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-500)' }}>Easy · Medium · Hard</span>
                    </div>
                  </div>
                </div>
                <Link to="/practice/sql" className="btn btn-primary btn-sm">
                  Practice SQL <ArrowRight style={{ width: 13, height: 13 }} />
                </Link>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-500)', lineHeight: 1.65, margin: 0 }}>
                SELECT, JOINs, Aggregation, Window Functions, CTEs, and advanced SQL concepts —
                all verified from SQL-Practice.com, LeetCode, and HackerRank.
              </p>
            </div>
            <div className="practice-track-body" style={{ paddingTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {SQL_TOPICS.map(t => (
                <Link
                  key={t.label}
                  to={`/practice/sql?topic=${encodeURIComponent(t.label)}`}
                  className="badge"
                  style={{
                    background: t.bg,
                    color: t.color,
                    borderColor: t.border,
                    textDecoration: 'none',
                    padding: '0.25rem 0.65rem',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="info-box info-box-blue">
          <ExternalLink style={{ width: 17, height: 17, flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>External Platform:</strong> All questions link directly to verified problems on LeetCode, GeeksforGeeks, HackerRank, SQL-Practice.com, and other platforms.
            GECRPlacement serves as a curated directory — clicking &ldquo;Practice&rdquo; opens the real problem in a new tab.
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 640px) { .practice-stats { grid-template-columns: repeat(4, 1fr) !important; } }
        @media (min-width: 768px) { .category-cards { grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  );
};

export default PracticePage;
