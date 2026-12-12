import React, { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Map, Clock, Check, RotateCcw, ArrowRight } from 'lucide-react';
import { CAREER_ROADMAPS } from '../data/roadmaps';
import { useLocalStorage } from '../hooks/useLocalStorage';
import './RoadmapsPage.css';

export function RoadmapsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const trackParam = searchParams.get('track');

  const activeTrack = useMemo(() => {
    return (
      CAREER_ROADMAPS.find((r) => r.id === trackParam) || CAREER_ROADMAPS[0]
    );
  }, [trackParam]);

  const [completedSteps, setCompletedSteps] = useLocalStorage('cc_roadmap_progress', {});

  const toggleStep = (stepId) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const completedInTrack = activeTrack.steps.filter((s) => completedSteps[s.id]).length;
  const progressPercent = Math.round((completedInTrack / activeTrack.steps.length) * 100);

  const resetTrackProgress = () => {
    setCompletedSteps((prev) => {
      const next = { ...prev };
      activeTrack.steps.forEach((step) => {
        delete next[step.id];
      });
      return next;
    });
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Map size={15} aria-hidden="true" />
            Career Roadmaps
          </div>
          <h1 className="page-header__title">Structured Career Roadmaps</h1>
          <p className="page-header__subtitle">
            Step-by-step learning timelines across 8 engineering, data, cloud, and AI roles. Track
            your progress locally as you learn.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="roadmap-tabs" role="group" aria-label="Career roadmap tracks">
            {CAREER_ROADMAPS.map((track) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`roadmap-tab${isSelected ? ' roadmap-tab--active' : ''}`}
                  onClick={() => setSearchParams({ track: track.id })}
                >
                  {track.role}
                </button>
              );
            })}
          </div>

          <div className="roadmap-overview">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                <span className="badge badge--purple">Career Track</span>
                <span className="badge badge--navy">
                  <Clock size={12} aria-hidden="true" />
                  {activeTrack.estimatedDuration}
                </span>
              </div>
              <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '0.5rem' }}>
                {activeTrack.role}
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                {activeTrack.tagline}
              </p>
              <div className="domain-card__tags" aria-label="Core skills">
                {activeTrack.coreSkills.map((skill) => (
                  <span key={skill} className="tech-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="roadmap-progress-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-navy-900)' }}>
                  Track Progress (Saved Locally)
                </span>
                <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-purple-700)' }}>
                  {completedInTrack}/{activeTrack.steps.length} Phases ({progressPercent}%)
                </span>
              </div>
              <div
                className="roadmap-progress-bar"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${activeTrack.role} completion progress`}
              >
                <div
                  className="roadmap-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.9rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link to="/learning" className="btn btn--ghost btn--sm">
                  Study Resources
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
                {completedInTrack > 0 && (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={resetTrackProgress}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    Reset Track
                  </button>
                )}
              </div>
            </div>
          </div>

          <ol className="timeline" aria-label={`${activeTrack.role} learning steps`}>
            {activeTrack.steps.map((step, index) => {
              const isDone = Boolean(completedSteps[step.id]);
              return (
                <li key={step.id} className="timeline-item">
                  <div
                    className={`timeline-marker${isDone ? ' timeline-marker--done' : ''}`}
                    aria-hidden="true"
                  >
                    {isDone ? <Check size={14} /> : index + 1}
                  </div>

                  <article className={`card timeline-card${isDone ? ' timeline-card--done' : ''}`}>
                    <div className="timeline-card__header">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                          <span className="badge badge--purple">
                            Step {index + 1} • {step.phase}
                          </span>
                          <span className="badge badge--navy">{step.duration}</span>
                        </div>
                        <h3 style={{ fontSize: 'var(--text-lg)' }}>{step.title}</h3>
                      </div>

                      <button
                        type="button"
                        className={`btn btn--sm ${isDone ? 'btn--primary' : 'btn--secondary'}`}
                        onClick={() => toggleStep(step.id)}
                        aria-pressed={isDone}
                      >
                        <Check size={14} aria-hidden="true" />
                        {isDone ? 'Completed' : 'Mark Complete'}
                      </button>
                    </div>

                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                      {step.summary}
                    </p>

                    <div className="timeline-topics">
                      {step.topics.map((topic) => (
                        <div key={topic} className="timeline-topic">
                          {topic}
                        </div>
                      ))}
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
