import React from 'react';
import { SearchX } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = SearchX,
  title = 'No records found',
  description = 'Try adjusting your search query or removing active filters to see available placement data.',
  actionLabel,
  onAction,
}) => {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 2rem',
        textAlign: 'center',
        maxWidth: 480,
        margin: '2rem auto',
      }}
      role="status"
      aria-label={title}
    >
      <div style={{
        width: 60,
        height: 60,
        borderRadius: 'var(--r-xl)',
        background: 'var(--bg-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-400)',
        marginBottom: '1.25rem',
      }}>
        <Icon style={{ width: 28, height: 28 }} aria-hidden="true" />
      </div>
      <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-900)', marginBottom: '0.5rem' }}>{title}</h3>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-500)', maxWidth: 340, marginBottom: actionLabel && onAction ? '1.5rem' : 0, lineHeight: 1.6 }}>{description}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn btn-navy btn-sm">
          {actionLabel}
        </button>
      )}
    </div>
  );
};
