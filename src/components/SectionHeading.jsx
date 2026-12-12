import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
  align = 'left',
}) {
  const isCentered = align === 'center';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isCentered ? 'column' : 'row',
        alignItems: isCentered ? 'center' : 'flex-end',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2rem',
        textAlign: isCentered ? 'center' : 'left',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ maxWidth: isCentered ? '640px' : '680px' }}>
        {eyebrow && (
          <p
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--color-purple-600)',
              marginBottom: '0.5rem',
            }}
          >
            {eyebrow}
          </p>
        )}
        <h2 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', marginBottom: subtitle ? '0.5rem' : 0 }}>
          {title}
        </h2>
        {subtitle && (
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-base)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn--secondary btn--sm">
          {actionLabel}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
