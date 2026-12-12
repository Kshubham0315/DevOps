import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DemoModal } from './DemoModal';
import { formatDateLabel } from '../utils/filters';

export function InternshipDetailModal({
  internship,
  isOpen,
  onClose,
  demoSubmitted,
  onSimulateApply,
}) {
  return (
    <DemoModal
      isOpen={isOpen}
      onClose={onClose}
      title={internship?.title || ''}
      subtitle={internship?.company}
      badge={<span className="badge badge--demo">Sample Demo Listing</span>}
      footer={
        <>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
            Close
          </button>
          {!demoSubmitted && (
            <button type="button" className="btn btn--primary btn--sm" onClick={onSimulateApply}>
              Simulate Demo Apply
            </button>
          )}
        </>
      }
    >
      {internship && (
        <>
          <p>{internship.description}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="badge badge--navy">Category: {internship.category}</span>
            <span className="badge badge--navy">Mode: {internship.workMode}</span>
            <span className="badge badge--navy">Duration: {internship.duration}</span>
            <span className="badge badge--navy">
              Stipend: {internship.stipend || 'Not specified'}
            </span>
            <span className="badge badge--navy">
              Deadline: {formatDateLabel(internship.deadline)}
            </span>
          </div>
          <div>
            <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-navy-900)' }}>
              Skills Required:
            </strong>
            <div className="domain-card__tags" style={{ marginTop: '0.4rem' }}>
              {internship.skills.map((skill) => (
                <span key={skill} className="tech-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          {demoSubmitted && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success-text)',
                fontWeight: 500,
              }}
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              Demo application simulated locally. No personal data was submitted or stored on a server.
            </div>
          )}
        </>
      )}
    </DemoModal>
  );
}

export function HackathonDetailModal({
  hackathon,
  isOpen,
  onClose,
  demoSubmitted,
  onSimulateRegister,
}) {
  return (
    <DemoModal
      isOpen={isOpen}
      onClose={onClose}
      title={hackathon?.name || ''}
      subtitle={hackathon ? `Organized by ${hackathon.organizer}` : ''}
      badge={<span className="badge badge--demo">Demo Event Registration</span>}
      footer={
        <>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
            Close
          </button>
          {!demoSubmitted && (
            <button type="button" className="btn btn--primary btn--sm" onClick={onSimulateRegister}>
              Simulate Demo Registration
            </button>
          )}
        </>
      }
    >
      {hackathon && (
        <>
          <p>{hackathon.description}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="badge badge--navy">Category: {hackathon.category}</span>
            <span className="badge badge--navy">Mode: {hackathon.eventMode}</span>
            <span className="badge badge--navy">Team Size: {hackathon.teamSize}</span>
            <span className="badge badge--navy">
              Deadline: {formatDateLabel(hackathon.deadline)}
            </span>
            <span className="badge badge--success">
              Prize: {hackathon.prize || 'Certificates & Recognition'}
            </span>
          </div>
          {demoSubmitted && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success-text)',
                fontWeight: 500,
              }}
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              Demo registration confirmed locally. No external registration was submitted.
            </div>
          )}
        </>
      )}
    </DemoModal>
  );
}
