import React from 'react';
import { BookOpen, Bookmark, ExternalLink } from 'lucide-react';
import { getSafeExternalUrl } from '../utils/filters';
import './DomainCard.css';

const LEVEL_BADGE_CLASS = {
  Beginner: 'badge--success',
  Intermediate: 'badge--purple',
  Advanced: 'badge--warning',
};

export function ResourceCard({ resource, isSaved = false, onToggleSave }) {
  const levelClass = LEVEL_BADGE_CLASS[resource.difficulty] || 'badge--navy';
  const safeUrl = getSafeExternalUrl(resource.url);

  return (
    <article className="card card--interactive domain-card">
      <div className="domain-card__top">
        <div className="domain-card__badges">
          <span className="badge badge--navy">{resource.category}</span>
          <span className={`badge ${levelClass}`}>{resource.difficulty}</span>
        </div>

        <div>
          <h3 className="domain-card__title">{resource.title}</h3>
          <div className="domain-card__org" style={{ marginTop: '0.35rem' }}>
            <BookOpen size={15} aria-hidden="true" />
            <span>{resource.provider}</span>
          </div>
        </div>

        <p className="domain-card__desc">{resource.description}</p>
      </div>

      <div className="domain-card__footer">
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
          Official Documentation
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {onToggleSave && (
            <button
              type="button"
              className={`bookmark-btn${isSaved ? ' bookmark-btn--saved' : ''}`}
              onClick={() => onToggleSave(resource.id)}
              aria-label={isSaved ? 'Remove resource from saved' : 'Bookmark resource'}
              aria-pressed={isSaved}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary btn--sm"
            >
              Open Resource
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
