import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, Briefcase } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section className="section">
      <div className="container">
        <div
          className="card"
          style={{
            maxWidth: '580px',
            margin: '2rem auto',
            textAlign: 'center',
            padding: '3rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <span className="badge badge--purple">404 Error</span>
          <div className="why-card__icon">
            <Compass size={24} aria-hidden="true" />
          </div>
          <h1 style={{ fontSize: 'var(--text-3xl)' }}>Page Not Found</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
            The route you requested does not exist on CampusConnect. Use the links below to return
            home or explore opportunities.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
            <Link to="/" className="btn btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Home
            </Link>
            <Link to="/internships" className="btn btn--secondary">
              <Briefcase size={16} aria-hidden="true" />
              Browse Internships
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
