import React from 'react';

export function StatsCard({ value, label, detail, icon: Icon }) {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            fontWeight: 800,
            color: 'var(--color-navy-900)',
            lineHeight: 1.1,
          }}
        >
          {value}
        </span>
        {Icon && (
          <span
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-purple-50)',
              color: 'var(--color-purple-600)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={20} aria-hidden="true" />
          </span>
        )}
      </div>
      <div style={{ fontWeight: 600, color: 'var(--color-navy-800)', fontSize: 'var(--text-sm)' }}>
        {label}
      </div>
      {detail && (
        <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>
          {detail}
        </div>
      )}
    </div>
  );
}
