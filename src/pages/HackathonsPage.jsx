import React, { useState, useMemo } from 'react';
import { Info, Trophy, Bookmark } from 'lucide-react';
import { FilterPanel } from '../components/FilterPanel';
import { HackathonCard } from '../components/HackathonCard';
import { EmptyState } from '../components/StateFeedback';
import { HackathonDetailModal } from '../components/OpportunityModals';
import { HACKATHONS, HACKATHON_CATEGORIES, HACKATHON_MODES } from '../data/hackathons';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { matchesQuery } from '../utils/filters';

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Deadline Soonest' },
  { value: 'name', label: 'Event Name (A–Z)' },
];

export function HackathonsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [eventMode, setEventMode] = useState('All');
  const [sortBy, setSortBy] = useState('deadline');
  const [savedOnly, setSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useLocalStorage('cc_saved_hackathons', []);
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [demoRegistered, setDemoRegistered] = useState(false);

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const filteredHackathons = useMemo(() => {
    const list = HACKATHONS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (eventMode !== 'All' && item.eventMode !== eventMode) return false;
      if (savedOnly && !savedIds.includes(item.id)) return false;
      return matchesQuery(searchQuery, [
        item.name,
        item.organizer,
        item.category,
        item.eventMode,
        item.description,
      ]);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
      return a.name.localeCompare(b.name);
    });
  }, [category, eventMode, sortBy, savedOnly, savedIds, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || category !== 'All' || eventMode !== 'All' || savedOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('All');
    setEventMode('All');
    setSortBy('deadline');
    setSavedOnly(false);
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Trophy size={15} aria-hidden="true" />
            Hackathon Zone
          </div>
          <h1 className="page-header__title">Hackathons &amp; Coding Competitions</h1>
          <p className="page-header__subtitle">
            Browse sample collegiate hackathons by technology track, format, prize info, and
            registration deadline.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="demo-notice" role="note">
            <div className="demo-notice__content">
              <Info size={18} aria-hidden="true" />
              <span>
                <strong>Demo Events:</strong> Hackathons listed here are sample demo events created
                to showcase filtering, event details, and frontend workflows.
              </span>
            </div>
            <button
              type="button"
              className={`btn btn--sm ${savedOnly ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setSavedOnly((prev) => !prev)}
              aria-pressed={savedOnly}
            >
              <Bookmark size={14} aria-hidden="true" />
              Saved ({savedIds.length})
            </button>
          </div>

          <FilterPanel
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search hackathons by event name, organizer, or topic..."
            categories={HACKATHON_CATEGORIES}
            selectedCategory={category}
            onCategoryChange={setCategory}
            selectFilters={[
              {
                id: 'hackathon-mode-filter',
                label: 'Mode',
                value: eventMode,
                options: HACKATHON_MODES,
                onChange: setEventMode,
              },
            ]}
            sortOptions={SORT_OPTIONS}
            sortValue={sortBy}
            onSortChange={setSortBy}
            totalCount={HACKATHONS.length}
            filteredCount={filteredHackathons.length}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {filteredHackathons.length === 0 ? (
            <EmptyState
              title="No matching demo hackathons"
              description="Try clearing filters or searching for another technology category."
              onAction={resetFilters}
            />
          ) : (
            <div className="grid-3">
              {filteredHackathons.map((hackathon) => (
                <HackathonCard
                  key={hackathon.id}
                  hackathon={hackathon}
                  isSaved={savedIds.includes(hackathon.id)}
                  onToggleSave={toggleSave}
                  onSelect={(item) => {
                    setDemoRegistered(false);
                    setSelectedHackathon(item);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <HackathonDetailModal
        hackathon={selectedHackathon}
        isOpen={Boolean(selectedHackathon)}
        onClose={() => setSelectedHackathon(null)}
        demoSubmitted={demoRegistered}
        onSimulateRegister={() => setDemoRegistered(true)}
      />
    </>
  );
}
