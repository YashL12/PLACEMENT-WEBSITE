import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, X, ChevronDown, ArrowLeft, ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { tracker } from '../services/tracker';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

const DIFF_CLASS = {
  Easy:   'diff-pill diff-easy',
  Medium: 'diff-pill diff-medium',
  Hard:   'diff-pill diff-hard',
};

const PLATFORM_COLORS = {
  LeetCode:       { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  GeeksforGeeks:  { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
  HackerRank:     { bg: '#ecfdf5', color: '#065f46', border: '#a7f3d0' },
  'SQL-Practice': { bg: '#f0f9ff', color: '#0369a1', border: '#bae6fd' },
  InterviewBit:   { bg: '#f5f3ff', color: '#5b21b6', border: '#ddd6fe' },
  CodeChef:       { bg: '#fff7ed', color: '#b45309', border: '#fde68a' },
  Codeforces:     { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
};

const PlatformBadge = ({ platform }) => {
  const s = PLATFORM_COLORS[platform] || { bg: 'var(--bg-subtle)', color: 'var(--text-700)', border: 'var(--border)' };
  return (
    <span className="badge" style={{ background: s.bg, color: s.color, borderColor: s.border }}>
      {platform}
    </span>
  );
};

const QuestionRow = ({ q }) => {
  const isVerified = q.companyTagSource === 'verified' || q.companyTagSource === 'gecr-pyq' || q.companyTagSource === 'verified-pyq';
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)',
      gap: '0.75rem', transition: 'background var(--t-fast)',
    }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-section)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.375rem' }}>
          {q.topic && (
            <span className="badge badge-blue">{q.topic}</span>
          )}
          <span className={DIFF_CLASS[q.difficulty] || DIFF_CLASS.Easy}>{q.difficulty}</span>
          {isVerified && (
            <span className="badge badge-navy">
              <ShieldCheck style={{ width: 10, height: 10 }} />Verified PYQ
            </span>
          )}
        </div>
        <Link to={`/practice/${q.slug}`} style={{
          fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-900)',
          textDecoration: 'none', display: 'block',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          transition: 'color var(--t-fast)',
        }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--blue)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-900)'}
        >
          {q.title}
        </Link>
        {q.companyTags && q.companyTags.length > 0 && (
          <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
            {q.companyTags.slice(0, 3).map(c => (
              <span key={c} style={{ fontSize: '0.6875rem', fontWeight: 500, color: 'var(--text-500)', background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', padding: '0.1rem 0.45rem', borderRadius: 'var(--r-sm)' }}>
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0 }}>
        <PlatformBadge platform={q.platform} />
        <Link to={`/practice/${q.slug}`} className="btn btn-outline btn-sm" style={{ background: '#fff', fontSize: '0.75rem' }}>
          View Problem
        </Link>
      </div>
    </div>
  );
};

export const QuestionListing = ({ category, title, description, subtitle, accentColor = 'var(--navy)' }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [questions, setQuestions]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [loadingMore, setLoadingMore]   = useState(false);
  const [hasMore, setHasMore]           = useState(false);
  const [page, setPage]                 = useState(1);
  const [matchCount, setMatchCount]     = useState(0);

  const [topicOptions, setTopicOptions] = useState(['All']);
  const [platforms, setPlatforms]       = useState([]);

  const searchQuery        = searchParams.get('q')          || '';
  const selectedDifficulty = searchParams.get('difficulty') || 'All';
  const selectedTopic      = searchParams.get('topic')      || 'All';
  const selectedPlatform   = searchParams.get('platform')   || 'All';

  const [inputSearch, setInputSearch] = useState(searchQuery);
  const searchDebounceTimer = useRef(null);

  useEffect(() => { setInputSearch(searchQuery); }, [searchQuery]);

  useEffect(() => {
    api.getCodingMeta()
      .then(res => {
        if (!res.success || !res.data) return;
        const d = res.data;
        if (category === 'DSA' && d.topics) {
          setTopicOptions(['All', ...d.topics.map(t => t.topic)]);
        } else if (category === 'SQL' && d.sqlTopics) {
          setTopicOptions(['All', ...d.sqlTopics.map(t => t.topic)]);
        }
        if (d.platforms) setPlatforms(d.platforms);
      })
      .catch(() => {});
  }, [category]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'All' || val === '') {
      next.delete(key);
    } else {
      next.set(key, val);
    }
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const handleSearchChange = (e) => {
    const v = e.target.value;
    setInputSearch(v);
    clearTimeout(searchDebounceTimer.current);
    searchDebounceTimer.current = setTimeout(() => {
      updateParam('q', v);
      if (v.trim().length >= 2) {
        tracker.trackSearch(v.trim(), 'practice');
      }
    }, 300);
  };

  const handleClearSearch = () => {
    setInputSearch('');
    updateParam('q', '');
  };

  const handleReset = () => {
    setInputSearch('');
    setSearchParams({}, { replace: true });
    setPage(1);
  };

  useEffect(() => {
    let mounted = true;
    const isFirstPage = page === 1;
    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);

    const params = {
      category,
      page,
      limit: 25,
    };
    if (searchQuery)                            params.q          = searchQuery;
    if (selectedDifficulty && selectedDifficulty !== 'All') params.difficulty = selectedDifficulty;
    if (selectedTopic      && selectedTopic      !== 'All') params.topic      = selectedTopic;
    if (selectedPlatform   && selectedPlatform   !== 'All') params.platform   = selectedPlatform;

    api.getCodingQuestions(params)
      .then(res => {
        if (!mounted) return;
        if (res.success && res.data) {
          const { questions: fetched, pagination } = res.data;
          setQuestions(prev => isFirstPage ? fetched : [...prev, ...fetched]);
          setHasMore(pagination.page < pagination.totalPages);
          setMatchCount(pagination.total);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
        setLoadingMore(false);
      });

    return () => { mounted = false; };
  }, [category, page, searchQuery, selectedDifficulty, selectedTopic, selectedPlatform]);

  const hasActiveFilters = Boolean(searchQuery || selectedDifficulty !== 'All' || selectedTopic !== 'All' || selectedPlatform !== 'All');

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', paddingBottom: '4rem' }} className="page-fade-in">
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-light)', padding: '2rem 0 1.625rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem', fontSize: '0.8125rem' }}>
            <Link to="/practice" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-500)', fontWeight: 500 }}>
              <ArrowLeft style={{ width: 14, height: 14 }} /> Practice
            </Link>
            <span style={{ color: 'var(--text-300)' }}>/</span>
            <span style={{ color: 'var(--text-900)', fontWeight: 700 }}>{category}</span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', margin: '0 0 0.375rem' }}>
            {title}
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-500)', margin: 0, maxWidth: 640, lineHeight: 1.6 }}>
            {subtitle || description}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '1.75rem' }}>
        {/* Controls Card */}
        <div className="card" style={{ padding: '1.125rem 1.25rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem', flexWrap: 'wrap' }}>
            <div className="search-bar" style={{ flex: 1, minWidth: 220, padding: '0.3rem 0.5rem 0.3rem 0.875rem', boxShadow: 'none' }}>
              <Search style={{ width: 16, height: 16, color: 'var(--text-400)', flexShrink: 0, marginRight: '0.5rem' }} />
              <input
                type="text"
                value={inputSearch}
                onChange={handleSearchChange}
                placeholder={`Search ${category} by title, topic, company...`}
                style={{ padding: '0.35rem 0', fontSize: '0.875rem' }}
              />
              {inputSearch && (
                <button onClick={handleClearSearch} className="btn-ghost" style={{ padding: '0.25rem', borderRadius: 'var(--r-sm)' }}>
                  <X style={{ width: 14, height: 14 }} />
                </button>
              )}
            </div>
            {hasActiveFilters && (
              <button onClick={handleReset} className="btn btn-outline btn-sm" style={{ background: '#fff' }}>
                Reset
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            {/* Difficulty Tabs */}
            <div className="filter-tabs">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  onClick={() => updateParam('difficulty', d)}
                  className={`filter-tab${selectedDifficulty === d ? ' active' : ''}`}
                  style={{
                    padding: '0.3rem 0.75rem',
                    fontSize: '0.75rem',
                    ...(selectedDifficulty === d && accentColor ? { background: accentColor } : {}),
                  }}
                >
                  {d}
                </button>
              ))}
            </div>

            {/* Topic filter */}
            {topicOptions.length > 2 && (
              <select
                value={selectedTopic}
                onChange={e => updateParam('topic', e.target.value)}
                className="form-input"
                style={{ width: 'auto', maxWidth: 230, padding: '0.375rem 0.75rem', fontSize: '0.8125rem' }}
              >
                {topicOptions.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            )}

            {/* Platform filter */}
            {platforms.length > 0 && (
              <select
                value={selectedPlatform}
                onChange={e => updateParam('platform', e.target.value)}
                className="form-input"
                style={{ width: 'auto', padding: '0.375rem 0.75rem', fontSize: '0.8125rem' }}
              >
                <option value="All">All Platforms</option>
                {platforms.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            )}

            <div style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-500)', fontWeight: 500 }}>
              Showing <strong style={{ color: 'var(--text-900)' }}>{questions.length}</strong> of <strong style={{ color: 'var(--text-900)' }}>{matchCount}</strong>
            </div>
          </div>
        </div>

        {/* Question Table */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
            <LoadingSpinner message={`Loading ${category} questions...`} />
          </div>
        ) : questions.length === 0 ? (
          <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ width: 52, height: 52, background: 'var(--bg-subtle)', borderRadius: 'var(--r-xl)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Search style={{ width: 22, height: 22, color: 'var(--text-400)' }} />
            </div>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-900)', marginBottom: '0.5rem' }}>No questions found</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-500)', marginBottom: '1.25rem' }}>
              Try different filters or reset to see all questions.
            </p>
            <button onClick={handleReset} className="btn btn-navy btn-sm">Reset Filters</button>
          </div>
        ) : (
          <>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.75rem 1.25rem', background: 'var(--bg-section)', borderBottom: '1px solid var(--border-light)',
                fontSize: '0.6875rem', fontWeight: 800, color: 'var(--text-500)', textTransform: 'uppercase', letterSpacing: '0.06em',
              }}>
                <span>Question</span>
                <span>Platform / Action</span>
              </div>

              {questions.map(q => <QuestionRow key={q.slug || q._id} q={q} />)}
            </div>

            {hasMore && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={loadingMore}
                  className="btn btn-outline"
                  style={{ background: '#fff' }}
                >
                  {loadingMore ? 'Loading...' : <><ChevronDown style={{ width: 15, height: 15 }} />Load More</>}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default QuestionListing;
