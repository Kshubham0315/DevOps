import React from 'react';
import { SearchX } from 'lucide-react';
import './StateFeedback.css';

export function EmptyState({
  title = 'No matching items found',
  description = 'Try clearing your search query or adjusting the active category and filter selections.',
  actionLabel = 'Reset all filters',
  onAction,
}) {
  return (
    <div className="state-box" role="status">
      <div className="state-box__icon">
        <SearchX size={24} aria-hidden="true" />
      </div>
      <h3 className="state-box__title">{title}</h3>
      <p className="state-box__desc">{description}</p>
      {onAction && (
        <button type="button" className="btn btn--secondary btn--sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingState({ count = 3 }) {
  return (
    <div className="skeleton-grid" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-line" style={{ width: '40%' }} />
          <div className="skeleton-line" style={{ width: '85%', height: '20px' }} />
          <div className="skeleton-line" style={{ width: '100%' }} />
          <div className="skeleton-line" style={{ width: '70%' }} />
        </div>
      ))}
    </div>
  );
}
