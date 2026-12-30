import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar, Layers, Lightbulb, ExternalLink,
  ChevronLeft, Share2, GitBranch, FolderArchive,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { Badge, formatYearLabel } from '../components/Badge';
import { RoundAccordion } from '../components/RoundAccordion';
import { CompanyDetailSkeleton } from '../components/CompanyDetailSkeleton';
import { EmptyState } from '../components/EmptyState';
import { CompanyLogo } from '../components/CompanyLogo';
import { AlumniAvatar } from '../components/AlumniAvatar';
import { tracker } from '../services/tracker';

export const CompanyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [activeExperienceId, setActiveExperienceId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.getCompanyById(id);
        if (res.success && res.data) {
          const compData = res.data.company;
          setCompany(compData);
          setExperiences(res.data.experiences || []);
          if (res.data.experiences && res.data.experiences.length > 0) {
            setActiveExperienceId(res.data.experiences[0]._id);
          }

          tracker.trackEvent('company_view', {
            companyId: compData._id,
            companyName: compData.name,
            placementYears: compData.placementYears,
          });

          try {
            const alumRes = await api.getAlumni({ company: compData.name });
            if (alumRes.success && alumRes.data?.alumni) {
              setAlumni(alumRes.data.alumni);
            }
          } catch (e) {
            console.error('Failed to load company alumni:', e);
          }
        }
      } catch (err) {
        console.error('Failed to load company details:', err);
        setError(err.message || 'Company not found');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    tracker.trackFeatureClick('share_company', { company: company?.name });
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <CompanyDetailSkeleton />;
  }

  if (error || !company) {
    return (
      <div style={{ background: 'var(--bg-page)', minHeight: '75vh', padding: '4rem 1.25rem' }}>
        <div className="container">
          <EmptyState
            title="Company not found"
            description={error || 'The company you requested does not exist or has not been published yet.'}
            actionLabel="Back to all companies"
            onAction={() => navigate('/companies')}
          />
        </div>
      </div>
    );
  }

  const activeExp =
    experiences.find((e) => e._id === activeExperienceId) || experiences[0];

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', padding: '1.75rem 0 4rem' }} className="page-fade-in">
      <div className="container" style={{ maxWidth: 1080 }}>
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link
            to="/companies"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-500)', transition: 'color var(--t-fast)' }}
          >
            <ChevronLeft style={{ width: 16, height: 16 }} />
            <span>Back to Company Directory</span>
          </Link>

          <button
            onClick={handleShare}
            className="btn btn-outline btn-sm"
            style={{ background: '#fff' }}
          >
            <Share2 style={{ width: 14, height: 14 }} />
            <span>{copied ? 'Link Copied!' : 'Share Company'}</span>
          </button>
        </div>

        {/* Company Header Card */}
        <div className="card" style={{ padding: '1.75rem 2rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem', flex: 1, minWidth: 260 }}>
              <CompanyLogo
                src={company.logoUrl}
                name={company.name}
                size="xl"
                enableZoom={true}
              />
              <div>
                <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
                  {company.name}
                </h1>

                {company.aliases && company.aliases.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-400)', fontWeight: 500 }}>Recognized Aliases:</span>
                    {company.aliases.map((alias, i) => (
                      <span
                        key={i}
                        className="mono"
                        style={{
                          fontSize: '0.72rem',
                          background: 'var(--bg-subtle)',
                          color: 'var(--text-700)',
                          padding: '0.15rem 0.5rem',
                          borderRadius: 'var(--r-sm)',
                          border: '1px solid var(--border-light)',
                        }}
                      >
                        {alias}
                      </span>
                    ))}
                  </div>
                )}

                {company.website && (
                  <div style={{ marginTop: '0.625rem' }}>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', color: 'var(--blue)', fontWeight: 600 }}
                    >
                      <span>{company.website.replace(/^https?:\/\//, '')}</span>
                      <ExternalLink style={{ width: 13, height: 13 }} />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Placement Seasons */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.45rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Calendar style={{ width: 14, height: 14, color: 'var(--text-400)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-500)', fontWeight: 600 }}>Placement Seasons:</span>
              </div>
              <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                {company.placementYears && company.placementYears.length > 0 ? (
                  company.placementYears.map((yr) => (
                    <Badge
                      key={yr}
                      variant={yr === 2026 ? 'year2026' : yr === 2025 ? 'year2025' : 'year2024'}
                    >
                      {formatYearLabel(yr)}
                    </Badge>
                  ))
                ) : (
                  <Badge variant="year2026">Report – 2026</Badge>
                )}
              </div>
            </div>
          </div>

          {company.about && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1.375rem', borderTop: '1px solid var(--border-light)' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-700)', lineHeight: 1.7 }}>{company.about}</p>
            </div>
          )}

          {company.generalAdvice && company.generalAdvice.length > 0 && (
            <div className="info-box info-box-amber" style={{ marginTop: '1.5rem', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>
                <Lightbulb style={{ width: 16, height: 16, color: 'var(--amber)', flexShrink: 0 }} />
                <span>Key Preparation &amp; Interview Advice for {company.name}</span>
              </div>
              <ul style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', lineHeight: 1.6 }}>
                {company.generalAdvice.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Alumni Information Section */}
        <div className="card" style={{ padding: '1.5rem 2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.125rem', paddingBottom: '0.875rem', borderBottom: '1px solid var(--border-light)', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 38, height: 38, borderRadius: 'var(--r-md)', background: 'var(--blue-50)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users style={{ width: 18, height: 18 }} />
              </div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-900)', margin: 0 }}>
                  Alumni Network &amp; Guidance for {company.name}
                </h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-500)', marginTop: 2 }}>
                  Connect with GECR Computer Department alumni working at {company.name}
                </p>
              </div>
            </div>
            <span className="badge badge-gray">
              {alumni.length} {alumni.length === 1 ? 'Alumnus' : 'Alumni'}
            </span>
          </div>

          {alumni.length > 0 ? (
            <div className="company-alumni-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '0.875rem' }}>
              {alumni.map((alum) => (
                <div
                  key={alum._id}
                  style={{
                    padding: '0.875rem 1rem',
                    borderRadius: 'var(--r-lg)',
                    border: '1px solid var(--border-light)',
                    background: 'var(--bg-section)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <AlumniAvatar
                      src={alum.profilePhoto}
                      name={alum.name}
                      size="md"
                    />
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {alum.name}
                      </h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {alum.jobTitle || 'Software Engineer'}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 3 }}>
                        <CompanyLogo src={company.logoUrl} name={company.name} size="sm" enableZoom={false} className="" />
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-500)', fontWeight: 600 }}>{company.name}</span>
                      </div>
                    </div>
                  </div>

                  <a
                    href={alum.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      tracker.trackEvent('alumni_linkedin_click', {
                        company: company.name,
                        alumnusName: alum.name,
                        alumnusId: alum._id,
                      });
                    }}
                    className="btn btn-sm"
                    style={{ background: '#0a66c2', color: '#fff', borderColor: '#0a66c2', flexShrink: 0, fontSize: '0.75rem' }}
                  >
                    <ExternalLink style={{ width: 13, height: 13 }} />
                    <span>LinkedIn</span>
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-400)', background: 'var(--bg-section)', borderRadius: 'var(--r-lg)', border: '1px dashed var(--border)' }}>
              No alumni profiles currently registered for {company.name}. Department alumni working here are invited to connect with the Training &amp; Placement cell.
            </div>
          )}
        </div>

        {/* Interview Experiences Section */}
        {experiences.length > 0 ? (
          <div>
            {experiences.length > 1 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.625rem' }}>
                  <Layers style={{ width: 15, height: 15, color: 'var(--navy)' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-700)' }}>
                    Select Interview Experience ({experiences.length} available)
                  </span>
                </div>
                <div style={{ overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
                  <div className="filter-tabs" style={{ flexWrap: 'nowrap' }}>
                    {experiences.map((exp) => {
                      const isActive = exp._id === activeExp?._id;
                      const yearLabel = formatYearLabel(exp.placementYear);

                      return (
                        <button
                          key={exp._id}
                          onClick={() => {
                            setActiveExperienceId(exp._id);
                            tracker.trackEvent('experience_tab_switch', {
                              company: company.name,
                              season: yearLabel,
                              role: exp.role || 'Software Engineer',
                            });
                          }}
                          className={`filter-tab${isActive ? ' active' : ''}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                        >
                          <span>{yearLabel}</span>
                          <span style={{
                            fontSize: '0.6875rem',
                            padding: '0.1rem 0.45rem',
                            borderRadius: 'var(--r-sm)',
                            background: isActive ? 'rgba(255,255,255,0.16)' : 'var(--bg-subtle)',
                            color: isActive ? '#fff' : 'var(--text-500)',
                          }}>
                            {exp.role || 'Software Engineer'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeExp && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Experience Overview Card */}
                <div className="card" style={{ padding: '1.5rem 2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-900)' }}>
                          {activeExp.role || 'Software Engineer'}
                        </span>
                        <Badge variant={activeExp.placementYear === 2026 ? 'year2026' : activeExp.placementYear === 2025 ? 'year2025' : 'year2024'}>
                          {formatYearLabel(activeExp.placementYear)}
                        </Badge>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-400)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <FolderArchive style={{ width: 13, height: 13 }} />
                        <span>Source: {activeExp.sourceDocument || 'Placement Records'} ({activeExp.sourcePage || 'Reported'})</span>
                      </span>
                    </div>

                    <div className="badge badge-navy" style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}>
                      Total {activeExp.rounds?.length || activeExp.totalRoundsCount || 0} Interview Rounds
                    </div>
                  </div>

                  {activeExp.processOverview && (
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-700)', lineHeight: 1.7, marginBottom: '0.875rem' }}>
                      {activeExp.processOverview}
                    </p>
                  )}

                  {activeExp.advice && activeExp.advice.length > 0 && (
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--amber)', display: 'block', marginBottom: '0.5rem' }}>
                        Reported Candidate Advice &amp; Tips:
                      </span>
                      <ul style={{ paddingLeft: '1.125rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.8125rem', color: 'var(--text-700)', lineHeight: 1.6 }}>
                        {activeExp.advice.map((adv, idx) => (
                          <li key={idx}>{adv}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeExp.alumniContributions && activeExp.alumniContributions.length > 0 && (
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.625rem' }}>
                        <GitBranch style={{ width: 14, height: 14 }} />
                        <span>Alumni Solution Repository:</span>
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {activeExp.alumniContributions.map((contrib, idx) => (
                          <div key={idx} style={{ padding: '0.75rem 1rem', background: 'var(--bg-section)', borderRadius: 'var(--r-lg)', border: '1px solid var(--border-light)', fontSize: '0.8125rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 600, color: 'var(--text-900)' }}>{contrib.name}</span>
                              {contrib.githubUrl && (
                                <a
                                  href={contrib.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mono"
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--blue)', fontSize: '0.75rem' }}
                                >
                                  <span>{contrib.githubUrl.replace('https://github.com/', '')}</span>
                                  <ExternalLink style={{ width: 13, height: 13 }} />
                                </a>
                              )}
                            </div>
                            {contrib.notes && (
                              <p style={{ color: 'var(--text-500)', fontSize: '0.75rem', marginTop: 4 }}>{contrib.notes}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Interview Rounds Header */}
                <div style={{ paddingTop: '0.25rem' }}>
                  <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-900)', marginBottom: 4 }}>
                    Interview Rounds &amp; Preserved Questions
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-500)' }}>
                    Click any round to expand questions, problem statements, and constraints.
                  </p>
                </div>

                {activeExp.rounds && activeExp.rounds.length > 0 ? (
                  <div>
                    {activeExp.rounds.map((round, idx) => (
                      <RoundAccordion
                        key={round._id || idx}
                        round={round}
                        defaultOpen={idx === 0 || round.questions?.length <= 8}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-400)', fontSize: '0.8125rem', fontStyle: 'italic' }}>
                    Round details are summarized in the process overview above.
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="No interview experiences available"
            description="There are currently no recorded interview experiences for this company."
          />
        )}
      </div>

      <style>{`
        @media (min-width: 768px) { .company-alumni-grid { grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  );
};

export default CompanyDetailPage;
