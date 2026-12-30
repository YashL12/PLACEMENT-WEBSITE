import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2, SearchX, ChevronLeft, ChevronRight, Search, X,
  AlertCircle, RotateCcw,
} from 'lucide-react';
import { api } from '../services/api';
import { CompanyCard } from '../components/CompanyCard';
import { CompanyCardSkeleton } from '../components/CompanyCardSkeleton';
import { EmptyState } from '../components/EmptyState';
import { tracker } from '../services/tracker';

const CATEGORY_TABS = [
  { label: 'All Seasons',   value: '' },
  { label: '2024',          value: '2024' },
  { label: '2025',          value: '2025' },
  { label: 'Report – 2026', value: '2026' },
];

export const CompaniesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQueryParam = searchParams.get('search') || '';
  const pageQueryParam = parseInt(searchParams.get('page') || '1', 10);
  const yearQueryParam = searchParams.get('year') || '';

  const [searchQuery, setSearchQuery] = useState(searchQueryParam);
  const [selectedYear, setSelectedYear] = useState(yearQueryParam);
  const [currentPage, setCurrentPage] = useState(pageQueryParam);

  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getCompanies({
        search: searchQuery,
        year: selectedYear || undefined,
        page: currentPage,
        limit: 12,
      });

      if (res.success && res.data) {
        setCompanies(res.data.companies || []);
        setPagination(res.data.pagination || { total: 0, page: 1, limit: 12, pages: 1 });
      } else {
        setError(res.message || 'Failed to retrieve companies');
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
      setError(err.message || 'Failed to load company directory. Please check server connectivity.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearchQuery(searchQueryParam);
    setCurrentPage(pageQueryParam);
    setSelectedYear(yearQueryParam);
  }, [searchQueryParam, pageQueryParam, yearQueryParam]);

  useEffect(() => {
    fetchCompanies();
  }, [searchQuery, selectedYear, currentPage]);

  const updateFilters = (newParams) => {
    const params = new URLSearchParams(searchParams);
    Object.keys(newParams).forEach((key) => {
      if (newParams[key] === '' || newParams[key] === null || newParams[key] === undefined) {
        params.delete(key);
      } else {
        params.set(key, newParams[key]);
      }
    });
    if ('search' in newParams || 'year' in newParams) {
      params.set('page', '1');
      setCurrentPage(1);
    }
    setSearchParams(params);
  };

  const handleYearTabClick = (val) => {
    setSelectedYear(val);
    updateFilters({ year: val, page: '1' });
    tracker.trackFeatureClick('filter_companies_category', { category: val || 'all' });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedYear('');
    setCurrentPage(1);
    setSearchParams({});
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }} className="page-fade-in">
      {/* Page Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-light)', padding: '2.25rem 0 1.75rem' }}>
        <div className="container">
          <div className="section-eyebrow" style={{ marginBottom: '0.75rem' }}>
            <Building2 style={{ width: 12, height: 12 }} aria-hidden="true" />
            Company Directory
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
            Placement Companies &amp; Interview Processes
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-500)', maxWidth: 640, lineHeight: 1.65 }}>
            Explore authentic multi-round interview breakdowns, round-by-round selection criteria,
            and verified interview questions across 2024, 2025, and Report – 2026.
          </p>

          {/* Category Filter Tabs */}
          <div style={{ marginTop: '1.375rem', overflowX: 'auto', paddingBottom: 2 }} className="no-scrollbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter by placement season">
              {CATEGORY_TABS.map((tab) => {
                const isActive = selectedYear === tab.value;
                return (
                  <button
                    key={tab.value}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleYearTabClick(tab.value)}
                    className={`filter-tab${isActive ? ' active' : ''}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ padding: '2rem 1.25rem 3.5rem' }}>
        {/* Search Bar */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div className="search-bar" style={{ padding: '0.375rem 0.5rem 0.375rem 1rem' }}>
            <Search style={{ width: 18, height: 18, color: 'var(--text-400)', flexShrink: 0, marginRight: '0.625rem' }} aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                updateFilters({ search: val });
                if (val.trim().length >= 2) {
                  tracker.trackSearch(val.trim(), 'companies');
                }
              }}
              placeholder="Search by company name or alias — TSS, RKIT, TatvaSoft, Kevit, eSparkBiz..."
              aria-label="Search companies"
              role="searchbox"
              style={{ padding: '0.45rem 0' }}
            />
            {searchQuery && (
              <button
                onClick={handleClearFilters}
                className="btn-ghost"
                style={{ padding: '0.375rem', borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                aria-label="Clear search"
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            )}
          </div>
        </div>

        {/* Results Count & Active Filter Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-500)', fontWeight: 500, marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {loading ? 'Searching...' : (
              <>
                Showing <strong style={{ color: 'var(--text-900)' }}>{companies.length}</strong> of{' '}
                <strong style={{ color: 'var(--text-900)' }}>{pagination.total}</strong>{' '}
                {pagination.total === 1 ? 'company' : 'companies'}
                {selectedYear && (
                  <span className="badge badge-navy">
                    Category: {selectedYear === '2026' ? 'Report – 2026' : selectedYear}
                  </span>
                )}
                {searchQuery && (
                  <span>
                    matching &ldquo;<strong style={{ color: 'var(--blue)' }}>{searchQuery}</strong>&rdquo;
                  </span>
                )}
              </>
            )}
          </span>
          {(searchQuery || selectedYear) && (
            <button
              onClick={handleClearFilters}
              style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <AlertCircle style={{ width: 18, height: 18, flexShrink: 0 }} />
              <span>{error}</span>
            </div>
            <button onClick={fetchCompanies} className="btn btn-outline btn-sm" style={{ background: '#fff' }}>
              <RotateCcw style={{ width: 14, height: 14 }} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Companies Grid */}
        {loading ? (
          <div className="companies-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.25rem' }}>
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <CompanyCardSkeleton key={idx} />
            ))}
          </div>
        ) : companies.length > 0 ? (
          <>
            <div className="companies-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.25rem' }}>
              {companies.map((company) => (
                <CompanyCard key={company._id} company={company} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <nav
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  marginTop: '2.75rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid var(--border-light)',
                }}
                aria-label="Pagination"
              >
                <div className="pagination">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => {
                      const newPage = currentPage - 1;
                      setCurrentPage(newPage);
                      updateFilters({ page: newPage.toString() });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="page-btn"
                    style={{ gap: '0.25rem', padding: '0 0.875rem' }}
                    aria-label="Previous page"
                  >
                    <ChevronLeft style={{ width: 15, height: 15 }} />
                    <span>Previous</span>
                  </button>

                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-500)', padding: '0 0.75rem', fontWeight: 500 }}>
                    Page <strong style={{ color: 'var(--text-900)' }}>{currentPage}</strong> of{' '}
                    <strong style={{ color: 'var(--text-900)' }}>{pagination.pages}</strong>
                  </span>

                  <button
                    disabled={currentPage >= pagination.pages}
                    onClick={() => {
                      const newPage = currentPage + 1;
                      setCurrentPage(newPage);
                      updateFilters({ page: newPage.toString() });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="page-btn"
                    style={{ gap: '0.25rem', padding: '0 0.875rem' }}
                    aria-label="Next page"
                  >
                    <span>Next</span>
                    <ChevronRight style={{ width: 15, height: 15 }} />
                  </button>
                </div>
              </nav>
            )}
          </>
        ) : (
          <EmptyState
            icon={SearchX}
            title={
              searchQuery
                ? `No companies matching "${searchQuery}"`
                : selectedYear
                ? `No companies found for ${selectedYear === '2026' ? 'Report – 2026' : selectedYear}`
                : 'No companies found'
            }
            description="We couldn't find any placement records matching your selection. Try a different season tab or clear your search keyword."
            actionLabel="Reset filters"
            onAction={handleClearFilters}
          />
        )}
      </div>

      <style>{`
        @media (min-width: 640px)  { .companies-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (min-width: 1024px) { .companies-grid { grid-template-columns: repeat(3, 1fr) !important; } }
      `}</style>
    </div>
  );
};

export default CompaniesPage;
