import React from 'react';
import { Link } from 'react-router-dom';
import {
  Info,
  Target,
  AlertCircle,
  CheckCircle2,
  Cloud,
  ArrowRight,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';

const PROBLEMS_SOLVED = [
  'Scattered internship links lost across group chats and unorganized spreadsheets.',
  'Lack of clear, role-specific learning progressions for first- and second-year students.',
  'Difficulty separating authoritative official docs from noisy tutorial blogs.',
  'No unified showcase space for student projects and hackathon readiness.',
];

const STUDENT_BENEFITS = [
  'Single navigation hub for internships, hackathons, projects, docs, and roadmaps.',
  'Local bookmarking and roadmap step completion saved directly in the browser.',
  'Clean, distraction-free SaaS experience built for mobile, tablet, and desktop.',
  'Transparent distinction between sample demo content and real external docs.',
];

export function AboutPage() {
  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Info size={15} aria-hidden="true" />
            About CampusConnect
          </div>
          <h1 className="page-header__title">Built to Guide Student Tech Careers</h1>
          <p className="page-header__subtitle">
            Learn why CampusConnect exists, the student challenges it addresses, and how its
            static architecture prepares for scalable cloud hosting.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="why-card__icon">
                <Target size={22} aria-hidden="true" />
              </div>
              <h2 style={{ fontSize: 'var(--text-xl)' }}>What CampusConnect Is</h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                CampusConnect is a centralized Student Opportunity &amp; Career Hub designed for
                college learners. It brings together sample internship listings, hackathon
                directories, verified technical documentation links, student project showcases, and
                8 structured career roadmaps in one cohesive React web application.
              </p>
            </article>

            <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="why-card__icon">
                <Cloud size={22} aria-hidden="true" />
              </div>
              <h2 style={{ fontSize: 'var(--text-xl)' }}>Purpose &amp; Cloud Readiness</h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                Beyond serving students, CampusConnect is architected as a pure static single-page
                application (SPA) using React and Vite. With zero server-side runtime requirements
                and zero hardcoded secrets, its production bundle is ready for Amazon S3 +
                CloudFront delivery and automated CI/CD pipelines.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <SectionHeading
            eyebrow="Impact & Purpose"
            title="Problems Solved &amp; Student Benefits"
            subtitle="Designed around real friction points college students encounter when preparing for tech roles."
          />

          <div className="grid-2">
            <article className="card">
              <h3
                style={{
                  fontSize: 'var(--text-lg)',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={20} color="#D97706" aria-hidden="true" />
                Problems It Solves
              </h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {PROBLEMS_SOLVED.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-purple-600)',
                        marginTop: '0.45rem',
                        flexShrink: 0,
                      }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="card">
              <h3
                style={{
                  fontSize: 'var(--text-lg)',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <CheckCircle2 size={20} color="#059669" aria-hidden="true" />
                Benefits for Students
              </h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {STUDENT_BENEFITS.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <CheckCircle2
                      size={16}
                      color="#059669"
                      style={{ marginTop: '0.2rem', flexShrink: 0 }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <div
            style={{
              marginTop: '2.5rem',
              display: 'flex',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <Link to="/roadmaps" className="btn btn--primary">
              Explore Career Roadmaps
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/contact" className="btn btn--secondary">
              Try Contact Demo
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
