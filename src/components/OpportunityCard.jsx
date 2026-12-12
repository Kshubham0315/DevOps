import React from 'react';
import { Building2, Clock, MapPin, Wallet, Bookmark, ArrowUpRight } from 'lucide-react';
import { formatDateLabel } from '../utils/filters';
import './DomainCard.css';

const MODE_BADGE_CLASS = {
  Remote: 'badge--success',
  Hybrid: 'badge--purple',
  'On-site': 'badge--info',
};

export function OpportunityCard({
  internship,
  isSaved = false,
  onToggleSave,
  onSelect,
}) {
  const modeClass = MODE_BADGE_CLASS[internship.workMode] || 'badge--navy';

  return (
    <article className="card card--interactive domain-card">
      <div className="domain-card__top">
        <div className="domain-card__badges">
          <span className={`badge ${modeClass}`}>
            <MapPin size={12} aria-hidden="true" />
            {internship.workMode}
          </span>
          {internship.isDemo && <span className="badge badge--demo">Demo Listing</span>}
        </div>

        <div>
          <h3 className="domain-card__title">{internship.title}</h3>
          <div className="domain-card__org" style={{ marginTop: '0.35rem' }}>
            <Building2 size={15} aria-hidden="true" />
            <span>{internship.company}</span>
          </div>
        </div>

        <p className="domain-card__desc">{internship.description}</p>

        <div className="domain-card__meta">
          <div className="domain-card__meta-item">
            <Clock size={14} aria-hidden="true" />
            <span>{internship.duration}</span>
          </div>
          <div className="domain-card__meta-item">
            <Wallet size={14} aria-hidden="true" />
            <span>{internship.stipend ? internship.stipend : 'Not specified'}</span>
          </div>
        </div>

        <div className="domain-card__tags" aria-label="Required skills">
          {internship.skills.map((skill) => (
            <span key={skill} className="tech-tag">
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="domain-card__footer">
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
          Apply by {formatDateLabel(internship.deadline)}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {onToggleSave && (
            <button
              type="button"
              className={`bookmark-btn${isSaved ? ' bookmark-btn--saved' : ''}`}
              onClick={() => onToggleSave(internship.id)}
              aria-label={isSaved ? 'Remove internship from saved' : 'Save internship'}
              aria-pressed={isSaved}
              title={isSaved ? 'Saved' : 'Save'}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onSelect(internship)}
          >
            Apply (Demo)
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
