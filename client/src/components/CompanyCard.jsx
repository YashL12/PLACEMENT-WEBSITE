import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Layers, ExternalLink } from 'lucide-react';
import { Badge, formatYearLabel } from './Badge';
import { CompanyLogo } from './CompanyLogo';

export const CompanyCard = ({ company }) => {
  if (!company) return null;

  const years = company.placementYears || [];
  const expCount = company.totalExperiencesCount || 0;

  return (
    <article className="company-card group">
      <div className="company-card-body">
        {/* Header row: logo + name */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', marginBottom: '0.875rem' }}>
          <CompanyLogo
            src={company.logoUrl}
            name={company.name}
            size="md"
            enableZoom={true}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Link
              to={`/companies/${company._id}`}
              style={{
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: 'var(--text-900)',
                textDecoration: 'none',
                display: 'block',
                lineHeight: 1.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--blue)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-900)'}
            >
              {company.name}
            </Link>

            {/* Aliases */}
            {company.aliases && company.aliases.length > 0 && (
              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
                {company.aliases.slice(0, 3).map((alias, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: '0.6875rem',
                      fontFamily: 'monospace',
                      background: 'var(--bg-subtle)',
                      color: 'var(--text-500)',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '4px',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    {alias}
                  </span>
                ))}
                {company.aliases.length > 3 && (
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-400)' }}>
                    +{company.aliases.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Website */}
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.6875rem',
                  color: 'var(--text-400)',
                  marginTop: '0.25rem',
                  textDecoration: 'none',
                  transition: 'color 0.15s',
                }}
                onClick={e => e.stopPropagation()}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--blue)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-400)'}
              >
                <ExternalLink style={{ width: 10, height: 10 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>
                  {company.website.replace(/^https?:\/\//, '')}
                </span>
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        {company.about ? (
          <p style={{
            fontSize: '0.8125rem',
            color: 'var(--text-500)',
            lineHeight: 1.65,
            marginBottom: '0.875rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {company.about}
          </p>
        ) : (
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-400)', fontStyle: 'italic', marginBottom: '0.875rem' }}>
            Interview process & question bank available.
          </p>
        )}

        {/* Season badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', flexWrap: 'wrap' }}>
          <Calendar style={{ width: 13, height: 13, color: 'var(--text-400)', flexShrink: 0 }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-500)', fontWeight: 500 }}>Seasons:</span>
          {years.length > 0 ? (
            years.map(yr => (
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

      {/* Footer */}
      <div className="company-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: 'var(--text-500)', fontWeight: 500 }}>
          <Layers style={{ width: 13, height: 13, color: 'var(--text-400)' }} />
          <span>{expCount} {expCount === 1 ? 'Experience' : 'Experiences'}</span>
        </div>
        <Link
          to={`/companies/${company._id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontSize: '0.8125rem',
            fontWeight: 700,
            color: 'var(--blue)',
            textDecoration: 'none',
            transition: 'gap 0.15s, color 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--blue-dark)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--blue)'; }}
        >
          <span>View Process</span>
          <ArrowRight style={{ width: 13, height: 13 }} />
        </Link>
      </div>
    </article>
  );
};

export default CompanyCard;
