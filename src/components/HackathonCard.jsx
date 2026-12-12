import React from 'react';
import { Calendar, Trophy, Users, Globe, Bookmark, ArrowUpRight } from 'lucide-react';
import { formatDateLabel } from '../utils/filters';
import './DomainCard.css';

export function HackathonCard({
  hackathon,
  isSaved = false,
  onToggleSave,
  onSelect,
}) {
  return (
    <article className="card card--interactive domain-card">
      <div className="domain-card__top">
        <div className="domain-card__badges">
          <span className="badge badge--purple">{hackathon.category}</span>
          {hackathon.isDemo && <span className="badge badge--demo">Demo Event</span>}
        </div>

        <div>
          <h3 className="domain-card__title">{hackathon.name}</h3>
          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-secondary)',
              fontWeight: 500,
              marginTop: '0.3rem',
            }}
          >
            Organized by {hackathon.organizer}
          </p>
        </div>

        <p className="domain-card__desc">{hackathon.description}</p>

        <div className="domain-card__meta">
          <div className="domain-card__meta-item">
            <Calendar size={14} aria-hidden="true" />
            <span>Due {formatDateLabel(hackathon.deadline)}</span>
          </div>
          <div className="domain-card__meta-item">
            <Globe size={14} aria-hidden="true" />
            <span>{hackathon.eventMode}</span>
          </div>
          <div className="domain-card__meta-item">
            <Users size={14} aria-hidden="true" />
            <span>{hackathon.teamSize}</span>
          </div>
          <div className="domain-card__meta-item">
            <Trophy size={14} aria-hidden="true" />
            <span>{hackathon.prize ? hackathon.prize : 'Certificates & Recognition'}</span>
          </div>
        </div>
      </div>

      <div className="domain-card__footer">
        <span className="badge badge--navy">{hackathon.eventMode}</span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {onToggleSave && (
            <button
              type="button"
              className={`bookmark-btn${isSaved ? ' bookmark-btn--saved' : ''}`}
              onClick={() => onToggleSave(hackathon.id)}
              aria-label={isSaved ? 'Remove hackathon from saved' : 'Save hackathon'}
              aria-pressed={isSaved}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onSelect(hackathon)}
          >
            Register (Demo)
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
