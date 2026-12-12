import React from 'react';

export function Logo({ light = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem' }}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill={light ? '#7C3AED' : '#0F172A'} />
        <path
          d="M18 8L27 12.5L18 17L9 12.5L18 8Z"
          fill="#FFFFFF"
        />
        <path
          d="M11.5 16V22.5C11.5 24.433 14.41 26 18 26C21.59 26 24.5 24.433 24.5 22.5V16L18 19.25L11.5 16Z"
          fill={light ? '#EDE9FE' : '#8B5CF6'}
        />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '1.15rem',
          letterSpacing: '-0.02em',
          color: light ? '#FFFFFF' : '#0F172A',
        }}
      >
        Campus<span style={{ color: light ? '#C4B5FD' : '#6D28D9' }}>Connect</span>
      </span>
    </span>
  );
}
