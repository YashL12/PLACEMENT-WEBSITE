import React, { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { Badge } from './Badge';
import { QuestionItem } from './QuestionItem';

export const RoundAccordion = ({ round, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (!round) return null;

  const questionsCount = round.questions?.length || 0;

  return (
    <div className="accordion" style={{ marginBottom: '0.75rem', boxShadow: 'var(--shadow-xs)' }}>
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="accordion-header"
        style={{ width: '100%', textAlign: 'left' }}
        aria-expanded={isOpen}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, flexWrap: 'wrap' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 30,
            height: 30,
            borderRadius: 'var(--r-md)',
            background: 'var(--navy)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.75rem',
            flexShrink: 0,
          }}>
            R{round.roundNumber}
          </span>
          <h3 style={{ fontSize: '0.96875rem', fontWeight: 700, color: 'var(--text-900)', margin: 0 }}>{round.roundName}</h3>
          <Badge variant={round.roundType}>{round.roundType}</Badge>

          <span style={{ fontSize: '0.75rem', color: 'var(--text-500)', fontWeight: 500, marginLeft: 'auto' }}>
            {questionsCount} {questionsCount === 1 ? 'Question' : 'Questions'}
          </span>
        </div>

        <div style={{ marginLeft: '0.5rem', color: 'var(--text-400)', display: 'flex', alignItems: 'center' }}>
          {isOpen ? <ChevronUp style={{ width: 18, height: 18, color: 'var(--navy)' }} /> : <ChevronDown style={{ width: 18, height: 18 }} />}
        </div>
      </button>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="accordion-body" style={{ paddingTop: '1rem', background: 'var(--bg-page)' }}>
          {round.description && (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-700)', marginBottom: '0.875rem', lineHeight: 1.65 }}>
              {round.description}
            </p>
          )}

          {round.instructions && (
            <div className="alert alert-warn" style={{ marginBottom: '1rem', fontSize: '0.8125rem' }}>
              <AlertTriangle style={{ width: 16, height: 16, flexShrink: 0, marginTop: 2 }} />
              <div>
                <span style={{ fontWeight: 700, display: 'block', marginBottom: 2 }}>Special Interview Instruction:</span>
                <span>{round.instructions}</span>
              </div>
            </div>
          )}

          {questionsCount > 0 ? (
            <div style={{ background: '#fff', borderRadius: 'var(--r-lg)', border: '1px solid var(--border-light)', padding: '0.5rem' }}>
              {round.questions.map((q, idx) => (
                <QuestionItem key={q._id || idx} question={q} index={idx} />
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-400)', fontStyle: 'italic', padding: '0.75rem 0', textAlign: 'center' }}>
              Detailed question descriptions are recorded in the process overview above.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
