import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  ExternalLink,
  Building2,
  Briefcase,
  Star,
  X,
  GraduationCap,
} from 'lucide-react';
import { api } from '../services/api';
import { EmptyState } from '../components/EmptyState';
import { AlumniAvatar } from '../components/AlumniAvatar';
import { tracker } from '../services/tracker';

export const AlumniPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQueryParam = searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(searchQueryParam);

  const [alumni, setAlumni] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 30, pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearchQuery(searchQueryParam);
  }, [searchQueryParam]);

  useEffect(() => {
    const fetchAlumni = async () => {
      try {
        setLoading(true);
        const res = await api.getAlumni({ search: searchQuery, limit: 60 });
        if (res.success && res.data) {
          setAlumni(res.data.alumni || []);
          setPagination(res.data.pagination);
          tracker.trackFeatureClick('alumni_directory_viewed');
        }
      } catch (err) {
        console.error('Failed to load alumni directory:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAlumni();
  }, [searchQuery]);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    const params = new URLSearchParams(searchParams);
    if (val.trim()) {
      params.set('search', val.trim());
      if (val.trim().length >= 2) {
        tracker.trackSearch(val.trim(), 'alumni');
      }
    } else {
      params.delete('search');
    }
    setSearchParams(params);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }} className="page-fade-in">
      {/* Page Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-light)', padding: '2.25rem 0 1.875rem' }}>
        <div className="container">
          <div className="section-eyebrow" style={{ marginBottom: '0.75rem' }}>
            <Users style={{ width: 12, height: 12 }} aria-hidden="true" />
            Professional Network
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
            GECR Alumni Directory
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-500)', maxWidth: 640, lineHeight: 1.65 }}>
            Connect with Government Engineering College Rajkot graduates working at premier
            technology companies. Reach out for mentorship, referrals, and career guidance.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.25rem 3.5rem' }}>
        {/* Search */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div className="search-bar" style={{ padding: '0.375rem 0.5rem 0.375rem 1rem' }}>
            <Search style={{ width: 18, height: 18, color: 'var(--text-400)', flexShrink: 0, marginRight: '0.625rem' }} aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by alumni name or company — Kevit, TatvaSoft, TSS, Software Engineer..."
              aria-label="Search alumni"
              role="searchbox"
              style={{ padding: '0.45rem 0' }}
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="btn-ghost"
                style={{ padding: '0.375rem', borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                aria-label="Clear search"
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            )}
          </div>
        </div>

        {/* Results count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-500)', fontWeight: 500, marginBottom: '1.5rem' }}>
          <span>
            {loading ? 'Loading...' : (
              <>
                Showing <strong style={{ color: 'var(--text-900)' }}>{alumni.length}</strong> of{' '}
                <strong style={{ color: 'var(--text-900)' }}>{pagination.total}</strong>{' '}
                {pagination.total === 1 ? 'alumnus' : 'alumni'}
                {searchQuery && (
                  <span>
                    {' '}matching &ldquo;<strong style={{ color: 'var(--blue)' }}>{searchQuery}</strong>&rdquo;
                  </span>
                )}
              </>
            )}
          </span>
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}
            >
              Clear search
            </button>
          )}
        </div>

        {/* Alumni grid */}
        {loading ? (
          <div className="alumni-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.25rem' }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <AlumniCardSkeleton key={i} />
            ))}
          </div>
        ) : alumni.length > 0 ? (
          <div className="alumni-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.25rem' }}>
            {alumni.map((member) => (
              <AlumniMemberCard key={member._id} member={member} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No alumni records found"
            description={
              searchQuery
                ? `No alumni matching "${searchQuery}" were found. Try searching by first name, last name, or company name.`
                : 'No alumni profiles have been published yet. Once graduates share their profiles, they will appear here.'
            }
            actionLabel={searchQuery ? 'Clear search' : undefined}
            onAction={searchQuery ? handleClearSearch : undefined}
          />
        )}
      </div>

      <style>{`
        @media (min-width: 640px)  { .alumni-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (min-width: 1024px) { .alumni-grid { grid-template-columns: repeat(3, 1fr) !important; } }
      `}</style>
    </div>
  );
};

// ─── Alumni Card Skeleton ───
const AlumniCardSkeleton = () => (
  <div className="card" style={{ padding: '1.375rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
      <div className="skeleton-shimmer" style={{ width: 48, height: 48, borderRadius: '9999px', flexShrink: 0 }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div className="skeleton-shimmer" style={{ height: 16, width: '75%' }} />
        <div className="skeleton-shimmer" style={{ height: 12, width: '50%' }} />
        <div className="skeleton-shimmer" style={{ height: 12, width: '65%' }} />
      </div>
    </div>
    <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div className="skeleton-shimmer" style={{ height: 12, width: 80 }} />
      <div className="skeleton-shimmer" style={{ height: 28, width: 84, borderRadius: 'var(--r-md)' }} />
    </div>
  </div>
);

// ─── Alumni Member Card ───
const AlumniMemberCard = ({ member }) => {
  return (
    <article
      className="card card-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
        borderColor: member.isFeatured ? 'rgba(37,99,235,0.35)' : undefined,
      }}
    >
      {/* Featured badge */}
      {member.isFeatured && (
        <div
          className="badge badge-amber"
          style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', fontSize: '0.625rem' }}
        >
          <Star style={{ width: 10, height: 10, fill: 'var(--amber)' }} aria-hidden="true" />
          <span>Featured</span>
        </div>
      )}

      <div style={{ padding: '1.375rem 1.5rem', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <AlumniAvatar
            src={member.profilePhoto}
            name={member.name}
            size="md"
          />

          <div style={{ flex: 1, minWidth: 0, paddingRight: member.isFeatured ? '4.5rem' : 0 }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-900)', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {member.name}
            </h3>

            {member.jobTitle ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-500)' }}>
                <Briefcase style={{ width: 12, height: 12, color: 'var(--text-400)', flexShrink: 0 }} aria-hidden="true" />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.jobTitle}</span>
              </div>
            ) : (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-400)', marginTop: '0.25rem' }}>GECR Graduate</p>
            )}

            {member.graduationYear && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-400)' }}>
                <GraduationCap style={{ width: 12, height: 12, color: 'var(--text-300)', flexShrink: 0 }} aria-hidden="true" />
                <span>Class of {member.graduationYear}</span>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.45rem', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--navy)' }}>
              <Building2 style={{ width: 13, height: 13, color: 'var(--blue)', flexShrink: 0 }} aria-hidden="true" />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.companyName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* LinkedIn action */}
      <div style={{
        padding: '0.75rem 1.5rem',
        background: 'var(--bg-section)',
        borderTop: '1px solid var(--border-light)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-400)', fontWeight: 500 }}>LinkedIn Profile</span>
        {member.linkedinUrl ? (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              tracker.trackEvent('alumni_linkedin_click', {
                alumnusId: member._id,
                name: member.name,
                company: member.companyName,
              });
            }}
            className="btn btn-sm"
            style={{ background: '#0a66c2', color: '#fff', borderColor: '#0a66c2', fontSize: '0.75rem' }}
            aria-label={`View ${member.name}'s LinkedIn profile (opens in new tab)`}
          >
            <svg style={{ width: 13, height: 13, fill: 'currentColor' }} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span>Connect</span>
            <ExternalLink style={{ width: 11, height: 11 }} aria-hidden="true" />
          </a>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-400)', fontStyle: 'italic' }}>Not available</span>
        )}
      </div>
    </article>
  );
};

export default AlumniPage;
