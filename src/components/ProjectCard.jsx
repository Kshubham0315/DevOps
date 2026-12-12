import React from 'react';
import { Code2, ExternalLink, Eye, User } from 'lucide-react';
import { getSafeExternalUrl } from '../utils/filters';
import './DomainCard.css';

export function ProjectCard({ project, onPreview }) {
  const safeGithubUrl = getSafeExternalUrl(project.githubUrl);
  return (
    <article className="card card--interactive domain-card">
      <div className="domain-card__top">
        <div className="domain-card__badges">
          <span className="badge badge--purple">{project.category}</span>
          {project.isDemo && <span className="badge badge--demo">Demo Project</span>}
        </div>

        <div>
          <h3 className="domain-card__title">{project.title}</h3>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)',
              marginTop: '0.3rem',
            }}
          >
            <User size={13} aria-hidden="true" />
            <span>{project.author}</span>
          </div>
        </div>

        <p className="domain-card__desc">{project.description}</p>

        <div className="domain-card__tags" aria-label="Technology stack">
          {project.stack.map((tech) => (
            <span key={tech} className="tech-tag">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="domain-card__footer">
        {safeGithubUrl && (
          <a
            href={safeGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--secondary btn--sm"
          >
            <Code2 size={14} aria-hidden="true" />
            GitHub Topics
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}

        {project.liveDemoUrl ? (
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onPreview(project)}
          >
            <Eye size={14} aria-hidden="true" />
            Live Demo Preview
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => onPreview(project)}
          >
            Architecture Notes
          </button>
        )}
      </div>
    </article>
  );
}
