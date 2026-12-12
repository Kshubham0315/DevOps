import React, { useState } from 'react';
import { Mail, Info, CheckCircle2, Send, ShieldAlert } from 'lucide-react';
import './ContactPage.css';

const INITIAL_VALUES = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactPage() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submittedPreview, setSubmittedPreview] = useState(null);

  const validate = (form) => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailPattern.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 4) {
      nextErrors.subject = 'Please enter a subject (at least 4 characters).';
    }
    if (!form.message.trim() || form.message.trim().length < 15) {
      nextErrors.message = 'Please enter a message of at least 15 characters.';
    }
    return nextErrors;
  };

  const handleChange = (field) => (e) => {
    const nextVal = e.target.value;
    setValues((prev) => ({ ...prev, [field]: nextVal }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedPreview(null);
      return;
    }

    setSubmittedPreview({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      timestamp: new Date().toLocaleTimeString(),
    });
    setValues(INITIAL_VALUES);
    setErrors({});
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Mail size={15} aria-hidden="true" />
            Contact Us (Frontend Demo)
          </div>
          <h1 className="page-header__title">Get in Touch</h1>
          <p className="page-header__subtitle">
            Test our validated contact form UI. Because CampusConnect currently runs as a static
            frontend without a backend, submissions are simulated in-browser only.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="demo-notice" role="note">
            <div className="demo-notice__content">
              <Info size={18} aria-hidden="true" />
              <span>
                <strong>Frontend Demo Notice:</strong> This form validates your input locally and
                displays a preview receipt. No message is actually sent or stored on a server.
              </span>
            </div>
          </div>

          <div className="contact-grid">
            <div className="card">
              <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>
                Send a Demo Inquiry
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                All fields are required. Client-side validation runs before previewing your submission.
              </p>

              {submittedPreview && (
                <div
                  role="status"
                  style={{
                    marginBottom: '1.5rem',
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-success-bg)',
                    color: 'var(--color-success-text)',
                    fontSize: 'var(--text-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    Demo Validation Passed ({submittedPreview.timestamp})
                  </div>
                  <span>
                    Preview recorded for <strong>{submittedPreview.name}</strong> ({submittedPreview.email})
                    regarding &ldquo;{submittedPreview.subject}&rdquo;. Because there is no backend
                    API connected yet, nothing was transmitted externally.
                  </span>
                </div>
              )}

              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className={`form-input${errors.name ? ' form-input--error' : ''}`}
                    placeholder="e.g., Ananya Sharma"
                    value={values.name}
                    onChange={handleChange('name')}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  />
                  {errors.name && (
                    <span id="contact-name-error" className="form-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    className={`form-input${errors.email ? ' form-input--error' : ''}`}
                    placeholder="e.g., student@university.edu"
                    value={values.email}
                    onChange={handleChange('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  />
                  {errors.email && (
                    <span id="contact-email-error" className="form-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-subject" className="form-label">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    className={`form-input${errors.subject ? ' form-input--error' : ''}`}
                    placeholder="e.g., Suggest a new Cloud resource"
                    value={values.subject}
                    onChange={handleChange('subject')}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  />
                  {errors.subject && (
                    <span id="contact-subject-error" className="form-error">
                      {errors.subject}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message" className="form-label">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    className={`form-textarea${errors.message ? ' form-textarea--error' : ''}`}
                    placeholder="Share your feedback, campus club collaboration idea, or resource suggestion..."
                    value={values.message}
                    onChange={handleChange('message')}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  />
                  {errors.message && (
                    <span id="contact-message-error" className="form-error">
                      {errors.message}
                    </span>
                  )}
                </div>

                <div>
                  <button type="submit" className="btn btn--primary">
                    <Send size={15} aria-hidden="true" />
                    Validate &amp; Simulate Send
                  </button>
                </div>
              </form>
            </div>

            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.65rem' }}>
                  <ShieldAlert size={19} color="#6D28D9" aria-hidden="true" />
                  <h3 style={{ fontSize: 'var(--text-base)' }}>Static Architecture Note</h3>
                </div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                  CampusConnect is built purely as a static React + Vite frontend without backend
                  APIs, databases, or hardcoded credentials. In a production phase, this form can be
                  wired to an API Gateway + AWS Lambda or SES endpoint.
                </p>
              </div>

              <div className="card">
                <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.5rem' }}>
                  What You Can Test Here
                </h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                  <li>• Required field checks on Name, Subject, and Message</li>
                  <li>• Email format validation</li>
                  <li>• Accessible error states &amp; live status announcements</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
