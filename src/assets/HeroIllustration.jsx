import React from 'react';

export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 520 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="CampusConnect student opportunity hub dashboard preview"
      style={{ width: '100%', height: 'auto', maxWidth: '520px' }}
    >
      {/* Background Frame */}
      <rect x="16" y="20" width="488" height="360" rx="20" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
      {/* Top Window Bar */}
      <rect x="16" y="20" width="488" height="44" rx="20" fill="#0F172A" />
      <rect x="16" y="44" width="488" height="20" fill="#0F172A" />
      <circle cx="42" cy="42" r="5" fill="#475569" />
      <circle cx="60" cy="42" r="5" fill="#475569" />
      <circle cx="78" cy="42" r="5" fill="#7C3AED" />
      <rect x="148" y="34" width="224" height="16" rx="8" fill="#1E293B" />

      {/* Left Mini Sidebar */}
      <rect x="34" y="82" width="112" height="278" rx="12" fill="#0F172A" />
      <rect x="48" y="102" width="84" height="24" rx="6" fill="#6D28D9" />
      <rect x="48" y="138" width="76" height="12" rx="6" fill="#334155" />
      <rect x="48" y="162" width="68" height="12" rx="6" fill="#334155" />
      <rect x="48" y="186" width="80" height="12" rx="6" fill="#334155" />
      <rect x="48" y="210" width="62" height="12" rx="6" fill="#334155" />
      <rect x="48" y="308" width="84" height="34" rx="8" fill="#1E293B" stroke="#334155" />

      {/* Card 1: Internship Preview */}
      <rect x="164" y="82" width="320" height="92" rx="12" fill="#FFFFFF" />
      <rect x="182" y="98" width="36" height="36" rx="8" fill="#EDE9FE" />
      <path d="M194 116L199 121L207 111" stroke="#6D28D9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="230" y="100" width="144" height="12" rx="6" fill="#0F172A" />
      <rect x="230" y="120" width="96" height="9" rx="4.5" fill="#64748B" />
      <rect x="404" y="98" width="62" height="22" rx="11" fill="#F5F3FF" />
      <rect x="415" y="106" width="40" height="6" rx="3" fill="#6D28D9" />
      <rect x="182" y="148" width="64" height="14" rx="7" fill="#F1F5F9" />
      <rect x="254" y="148" width="74" height="14" rx="7" fill="#F1F5F9" />
      <rect x="336" y="148" width="54" height="14" rx="7" fill="#D1FAE5" />

      {/* Card 2: Hackathon + Roadmap Row */}
      <rect x="164" y="190" width="152" height="170" rx="12" fill="#FFFFFF" />
      <rect x="180" y="208" width="56" height="18" rx="9" fill="#FEF3C7" />
      <rect x="180" y="238" width="112" height="12" rx="6" fill="#0F172A" />
      <rect x="180" y="258" width="90" height="9" rx="4.5" fill="#64748B" />
      <rect x="180" y="286" width="120" height="8" rx="4" fill="#E2E8F0" />
      <rect x="180" y="286" width="84" height="8" rx="4" fill="#6D28D9" />
      <rect x="180" y="314" width="120" height="28" rx="8" fill="#0F172A" />

      {/* Card 3: Career Timeline */}
      <rect x="332" y="190" width="152" height="170" rx="12" fill="#FFFFFF" />
      <rect x="348" y="208" width="98" height="11" rx="5.5" fill="#0F172A" />
      <circle cx="358" cy="244" r="7" fill="#6D28D9" />
      <rect x="374" y="239" width="88" height="10" rx="5" fill="#334155" />
      <line x1="358" y1="251" x2="358" y2="275" stroke="#CBD5E1" strokeWidth="2" />
      <circle cx="358" cy="282" r="7" fill="#6D28D9" />
      <rect x="374" y="277" width="76" height="10" rx="5" fill="#334155" />
      <line x1="358" y1="289" x2="358" y2="313" stroke="#CBD5E1" strokeWidth="2" />
      <circle cx="358" cy="320" r="7" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2" />
      <rect x="374" y="315" width="84" height="10" rx="5" fill="#94A3B8" />
    </svg>
  );
}
