import React from 'react';

export const CompanyCardSkeleton = () => {
  return (
    <div className="company-card">
      <div className="company-card-body">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', marginBottom: '1rem' }}>
          <div className="skeleton-shimmer" style={{ width: 48, height: 48, borderRadius: 'var(--r-lg)', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="skeleton-shimmer" style={{ height: 16, width: '75%' }} />
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              <div className="skeleton-shimmer" style={{ height: 12, width: 48 }} />
              <div className="skeleton-shimmer" style={{ height: 12, width: 64 }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.125rem' }}>
          <div className="skeleton-shimmer" style={{ height: 12, width: '100%' }} />
          <div className="skeleton-shimmer" style={{ height: 12, width: '80%' }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="skeleton-shimmer" style={{ height: 14, width: 56 }} />
          <div className="skeleton-shimmer" style={{ height: 20, width: 52, borderRadius: 'var(--r-full)' }} />
          <div className="skeleton-shimmer" style={{ height: 20, width: 52, borderRadius: 'var(--r-full)' }} />
        </div>
      </div>

      <div className="company-card-footer">
        <div className="skeleton-shimmer" style={{ height: 14, width: 96 }} />
        <div className="skeleton-shimmer" style={{ height: 14, width: 80 }} />
      </div>
    </div>
  );
};
