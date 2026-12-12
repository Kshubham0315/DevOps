import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Trophy,
  BookOpen,
  Map,
  Compass,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { HeroIllustration } from '../assets/HeroIllustration';
import { SearchBar } from '../components/SearchBar';
import { SectionHeading } from '../components/SectionHeading';
import { StatsCard } from '../components/StatsCard';
import { OpportunityCard } from '../components/OpportunityCard';
import { HackathonCard } from '../components/HackathonCard';
import { ResourceCard } from '../components/ResourceCard';
import {
  InternshipDetailModal,
  HackathonDetailModal,
} from '../components/OpportunityModals';
import { INTERNSHIPS } from '../data/internships';
import { HACKATHONS } from '../data/hackathons';
import { LEARNING_RESOURCES } from '../data/resources';
import { HOME_STATS, WHY_CAMPUSCONNECT, DEMO_TESTIMONIALS } from '../data/homeData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import './HomePage.css';

const STAT_ICONS = [Briefcase, Trophy, BookOpen, Map];
const WHY_ICONS = {
  Compass,
  Map,
  BookOpen,
  ShieldCheck,
};

export function HomePage() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [savedInternships, setSavedInternships] = useLocalStorage('cc_saved_internships', []);
  const [savedHackathons, setSavedHackathons] = useLocalStorage('cc_saved_hackathons', []);
  const [savedResources, setSavedResources] = useLocalStorage('cc_saved_resources', []);

  const [selectedInternship, setSelectedInternship] = useState(null);
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const toggleItem = (setter, id) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleHeroSearch = (query) => {
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/internships?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/internships');
    }
  };

  const featuredInternships = INTERNSHIPS.slice(0, 3);
  const featuredHackathons = HACKATHONS.slice(0, 3);
  const featuredResources = LEARNING_RESOURCES.slice(0, 3);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <span className="hero__eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              Student Opportunity &amp; Career Hub
            </span>
            <h1 className="hero__title">
              Discover Opportunities.{' '}
              <span className="hero__title-accent">Build Your Future.</span>
            </h1>
            <p className="hero__subtitle">
              CampusConnect brings together sample internships, hackathons, official technical
              learning paths, student showcase projects, and interactive career roadmaps in one
              clean workspace.
            </p>

            <div className="hero__search">
              <SearchBar
                value={heroSearch}
                onChange={setHeroSearch}
                onSubmit={handleHeroSearch}
                placeholder="Search internships by role, skill (React, AWS, Python)..."
                label="Search opportunities"
                submitLabel="Search"
              />
            </div>

            <div className="hero__ctas">
              <Link to="/internships" className="btn btn--primary btn--lg">
                Explore Opportunities
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                to="/roadmaps"
                className="btn btn--secondary btn--lg"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#FFFFFF', borderColor: '#475569' }}
              >
                View Career Roadmaps
              </Link>
            </div>

            <p className="hero__trust">
              Includes curated external docs plus clearly labeled demo internships, hackathons, and projects.
            </p>
          </div>

          <div className="hero__visual">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="section" aria-label="Platform overview statistics">
        <div className="container">
          <div className="grid-4">
            {HOME_STATS.map((stat, idx) => (
              <StatsCard
                key={stat.id}
                value={stat.value}
                label={stat.label}
                detail={stat.detail}
                icon={STAT_ICONS[idx]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Internships */}
      <section className="section section--white">
        <div className="container">
          <SectionHeading
            eyebrow="Internship Hub (Sample Data)"
            title="Featured Internships"
            subtitle="Explore sample student roles across web development, cloud, data, and AI. All listings below are illustrative demo data."
            actionLabel="View All Internships"
            actionTo="/internships"
          />
          <div className="grid-3">
            {featuredInternships.map((internship) => (
              <OpportunityCard
                key={internship.id}
                internship={internship}
                isSaved={savedInternships.includes(internship.id)}
                onToggleSave={(id) => toggleItem(setSavedInternships, id)}
                onSelect={(item) => {
                  setDemoSubmitted(false);
                  setSelectedInternship(item);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hackathons */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Hackathon Zone (Demo Events)"
            title="Upcoming Demo Hackathons"
            subtitle="Preview collegiate hackathons and coding challenges by category, mode, and registration deadline."
            actionLabel="Explore Hackathons"
            actionTo="/hackathons"
          />
          <div className="grid-3">
            {featuredHackathons.map((hackathon) => (
              <HackathonCard
                key={hackathon.id}
                hackathon={hackathon}
                isSaved={savedHackathons.includes(hackathon.id)}
                onToggleSave={(id) => toggleItem(setSavedHackathons, id)}
                onSelect={(item) => {
                  setDemoSubmitted(false);
                  setSelectedHackathon(item);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Learning Resources Preview */}
      <section className="section section--white">
        <div className="container">
          <SectionHeading
            eyebrow="Learning Hub"
            title="Curated Technical Learning Resources"
            subtitle="Direct links to official documentation and beginner-to-advanced study guides across 8 core tech tracks."
            actionLabel="Browse Learning Hub"
            actionTo="/learning"
          />
          <div className="grid-3">
            {featuredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                isSaved={savedResources.includes(resource.id)}
                onToggleSave={(id) => toggleItem(setSavedResources, id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why CampusConnect */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Platform Value"
            title="Why CampusConnect?"
            subtitle="Designed to turn fragmented student career preparation into an organized, repeatable workflow."
            align="center"
          />
          <div className="grid-4">
            {WHY_CAMPUSCONNECT.map((item) => {
              const Icon = WHY_ICONS[item.iconName] || Compass;
              return (
                <article key={item.id} className="card why-card">
                  <div className="why-card__icon">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>{item.title}</h3>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Student Testimonials (Clearly Labeled Demo Content) */}
      <section className="section section--white">
        <div className="container">
          <SectionHeading
            eyebrow="Illustrative Voices (Demo Content)"
            title="Student Feedback Preview"
            subtitle="Sample student personas demonstrating how CampusConnect supports college career preparation."
          />
          <div className="grid-3">
            {DEMO_TESTIMONIALS.map((item) => (
              <article key={item.id} className="card testimonial-card">
                <p className="testimonial-card__quote">&ldquo;{item.quote}&rdquo;</p>
                <div className="testimonial-card__author">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-navy-900)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {item.role}
                    </div>
                  </div>
                  <span className="badge badge--demo">{item.badge}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InternshipDetailModal
        internship={selectedInternship}
        isOpen={Boolean(selectedInternship)}
        onClose={() => setSelectedInternship(null)}
        demoSubmitted={demoSubmitted}
        onSimulateApply={() => setDemoSubmitted(true)}
      />

      <HackathonDetailModal
        hackathon={selectedHackathon}
        isOpen={Boolean(selectedHackathon)}
        onClose={() => setSelectedHackathon(null)}
        demoSubmitted={demoSubmitted}
        onSimulateRegister={() => setDemoSubmitted(true)}
      />
    </>
  );
}
