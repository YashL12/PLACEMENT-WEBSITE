import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, ExternalLink, Share2, Check,
  ShieldCheck, Building2, Code2, Database, AlertCircle,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { tracker } from '../services/tracker';

const DIFF_CLASS = {
  Easy:   'diff-pill diff-easy',
  Medium: 'diff-pill diff-medium',
  Hard:   'diff-pill diff-hard',
};

const PLATFORM_STYLES = {
  LeetCode:       { bg: '#2563eb', hover: '#1d4ed8' },
  GeeksforGeeks:  { bg: '#16a34a', hover: '#15803d' },
  HackerRank:     { bg: '#059669', hover: '#047857' },
  'SQL-Practice': { bg: '#0369a1', hover: '#075985' },
  InterviewBit:   { bg: '#7c3aed', hover: '#6d28d9' },
  CodeChef:       { bg: '#b45309', hover: '#92400e' },
};

export const CodingWorkspacePage = () => {
  const { slug } = useParams();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [copied, setCopied]     = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    api.getCodingQuestionBySlug(slug)
      .then(res => {
        if (!mounted) return;
        if (res.success && res.data) {
          const q = res.data;
          setQuestion(q);
          tracker.trackPracticeView({
            questionId: q._id,
            title: q.title,
            category: q.category,
            difficulty: q.difficulty,
            topic: q.topic,
          });
        } else {
          setError(res.message || 'Question not found');
        }
      })
      .catch(() => { if (mounted) setError('Failed to load question.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [slug]);

  const handleShare = async () => {
    const url = window.location.href;
    tracker.trackFeatureClick('share_coding_question', { title: question?.title });
    if (navigator.share) {
      try { await navigator.share({ title: question?.title, url }); return; } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { window.prompt('Copy link:', url); }
  };

  if (loading) {
    return (
      <div style={{ background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <LoadingSpinner message="Loading question..." />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div style={{ background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '2rem' }}>
        <div className="card" style={{ maxWidth: 400, padding: '2.5rem', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ width: 52, height: 52, background: 'var(--red-50)', borderRadius: 'var(--r-xl)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <AlertCircle style={{ width: 24, height: 24, color: 'var(--red)' }} />
          </div>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-900)', marginBottom: '0.5rem' }}>Question Not Found</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-500)', marginBottom: '1.5rem' }}>
            {error || 'This question does not exist or has been moved.'}
          </p>
          <Link to="/practice" className="btn btn-navy btn-sm">
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back to Practice
          </Link>
        </div>
      </div>
    );
  }

  const diffClass = DIFF_CLASS[question.difficulty] || DIFF_CLASS.Easy;
  const platform = question.platform || 'LeetCode';
  const platformStyle = PLATFORM_STYLES[platform] || { bg: 'var(--navy)', hover: 'var(--navy-light)' };
  const isVerified = question.companyTagSource === 'verified' || question.companyTagSource === 'gecr-pyq' || question.companyTagSource === 'verified-pyq';
  const categoryHref = question.category === 'SQL' ? '/practice/sql' : '/practice/dsa';
  const nav = question.navigation || {};

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', padding: '1.75rem 0 3.5rem' }} className="page-fade-in">
      <div className="container" style={{ maxWidth: 880 }}>
        {/* Breadcrumb + Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-500)' }}>
            <Link to="/practice" style={{ color: 'var(--text-500)' }}>Practice</Link>
            <span style={{ color: 'var(--text-300)' }}>/</span>
            <Link to={categoryHref} style={{ color: 'var(--text-500)' }}>{question.category}</Link>
            <span style={{ color: 'var(--text-300)' }}>/</span>
            <span style={{ color: 'var(--text-900)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>
              {question.title}
            </span>
          </div>
          <button onClick={handleShare} className="btn btn-outline btn-sm" style={{ background: '#fff', fontSize: '0.75rem' }}>
            {copied ? <><Check style={{ width: 13, height: 13, color: 'var(--green)' }} />Copied!</> : <><Share2 style={{ width: 13, height: 13 }} />Share</>}
          </button>
        </div>

        {/* Main Workspace Panel */}
        <div className="workspace-panel" style={{ boxShadow: 'var(--shadow-md)' }}>
          {/* Question Header */}
          <div className="workspace-panel-header" style={{ background: '#fff', padding: '1.75rem 2rem', flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span className={`badge ${question.category === 'SQL' ? 'badge-sky' : 'badge-purple'}`}>
                {question.category === 'SQL' ? <Database style={{ width: 11, height: 11 }} /> : <Code2 style={{ width: 11, height: 11 }} />}
                {question.category === 'DSA' && question.topic ? `DSA · ${question.topic}` : question.category}
              </span>

              <span className={diffClass}>
                {question.difficulty}
              </span>

              {isVerified && (
                <span className="badge badge-navy">
                  <ShieldCheck style={{ width: 11, height: 11 }} /> Verified GECR PYQ
                </span>
              )}
            </div>

            <h1 style={{ fontSize: 'clamp(1.25rem, 3vw, 1.75rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', lineHeight: 1.25, margin: 0 }}>
              {question.title}
            </h1>

            {question.companyTags && question.companyTags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-400)', fontWeight: 500 }}>Recruiting companies:</span>
                {question.companyTags.map(c => (
                  <span key={c} className="badge badge-amber" style={{ fontSize: '0.7rem' }}>
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Body */}
          <div style={{ padding: '1.75rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {question.interviewContext && !/excel/i.test(question.interviewContext) && (
              <div className="info-box info-box-blue">
                <Building2 style={{ width: 16, height: 16, flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>
                    Placement Context
                  </div>
                  <p style={{ fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>
                    {question.interviewContext}
                  </p>
                </div>
              </div>
            )}

            <div>
              <h2 style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.625rem' }}>
                Problem Description
              </h2>
              <div style={{
                fontSize: '0.9375rem', color: 'var(--text-700)', lineHeight: 1.75,
                whiteSpace: 'pre-wrap',
                background: 'var(--bg-section)', padding: '1.25rem', borderRadius: 'var(--r-lg)',
                border: '1px solid var(--border-light)',
              }}>
                {question.statement}
              </div>
            </div>

            {question.constraints && (
              <div>
                <h3 style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
                  Constraints
                </h3>
                <div className="mono" style={{ background: 'var(--bg-section)', padding: '0.875rem 1rem', borderRadius: 'var(--r-lg)', border: '1px solid var(--border-light)', fontSize: '0.8125rem', color: 'var(--text-700)' }}>
                  {question.constraints}
                </div>
              </div>
            )}

            {question.examples && question.examples.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.625rem' }}>
                  Examples
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {question.examples.map((ex, i) => (
                    <div key={i} className="mono" style={{ background: 'var(--bg-section)', border: '1px solid var(--border-light)', borderRadius: 'var(--r-lg)', padding: '1rem', fontSize: '0.8125rem' }}>
                      <div style={{ color: 'var(--text-400)', fontSize: '0.6875rem', fontWeight: 700, marginBottom: '0.45rem' }}>Example {i + 1}</div>
                      <div><span style={{ color: 'var(--text-500)' }}>Input: </span><span style={{ color: 'var(--blue)', fontWeight: 600 }}>{ex.input}</span></div>
                      <div><span style={{ color: 'var(--text-500)' }}>Output: </span><span style={{ color: 'var(--green)', fontWeight: 600 }}>{ex.output}</span></div>
                      {ex.explanation && (
                        <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)', color: 'var(--text-500)', fontFamily: 'Inter, sans-serif', fontSize: '0.8125rem' }}>
                          <span style={{ fontWeight: 600 }}>Explanation: </span>{ex.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: '1rem',
              padding: '1.25rem 1.5rem', borderRadius: 'var(--r-xl)',
              background: 'var(--bg-section)', border: '1px solid var(--border-light)',
              marginTop: '0.25rem',
            }}>
              <div>
                <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.2rem' }}>
                  Solve on Platform
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-900)' }}>
                  Practice this problem on{' '}
                  <span style={{ color: platformStyle.bg }}>{platform}</span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-500)', marginTop: '0.2rem' }}>
                  Opens the official problem with full test suite and online editor.
                </p>
              </div>

              {question.externalUrl ? (
                <a href={question.externalUrl} target="_blank" rel="noopener noreferrer"
                  onClick={() => {
                    tracker.trackEvent('practice_solve_click', {
                      questionId: question._id,
                      title: question.title,
                      platform,
                      category: question.category,
                      url: question.externalUrl,
                    });
                  }}
                  className="btn"
                  style={{
                    background: platformStyle.bg,
                    color: '#fff',
                    borderColor: platformStyle.bg,
                    flexShrink: 0,
                  }}
                >
                  Solve on {platform} <ExternalLink style={{ width: 15, height: 15 }} />
                </a>
              ) : (
                <div className="badge badge-gray" style={{ padding: '0.5rem 1rem' }}>
                  Link pending verification
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Prev / Next Navigation */}
        {(nav.prev || nav.next) && (
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            {nav.prev ? (
              <Link to={`/practice/${nav.prev.slug}`}
                className="card card-interactive"
                style={{
                  flex: 1, minWidth: 220, display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.875rem 1.125rem', textDecoration: 'none',
                }}
              >
                <ChevronLeft style={{ width: 18, height: 18, color: 'var(--text-400)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-400)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Previous</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {nav.prev.title}
                  </div>
                </div>
              </Link>
            ) : <div style={{ flex: 1 }} />}
            {nav.next ? (
              <Link to={`/practice/${nav.next.slug}`}
                className="card card-interactive"
                style={{
                  flex: 1, minWidth: 220, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem',
                  padding: '0.875rem 1.125rem', textDecoration: 'none', textAlign: 'right',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-400)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Next</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {nav.next.title}
                  </div>
                </div>
                <ChevronRight style={{ width: 18, height: 18, color: 'var(--text-400)', flexShrink: 0 }} />
              </Link>
            ) : <div style={{ flex: 1 }} />}
          </div>
        )}
      </div>
    </div>
  );
};

export default CodingWorkspacePage;
