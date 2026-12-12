import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, Briefcase, Bookmark } from 'lucide-react';
import { FilterPanel } from '../components/FilterPanel';
import { OpportunityCard } from '../components/OpportunityCard';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { InternshipDetailModal } from '../components/OpportunityModals';
import { INTERNSHIPS, INTERNSHIP_CATEGORIES, WORK_MODES } from '../data/internships';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { matchesQuery } from '../utils/filters';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Posted' },
  { value: 'deadline', label: 'Deadline Soonest' },
  { value: 'stipend', label: 'Stipend Listed First' },
  { value: 'title', label: 'Title (A–Z)' },
];

export function InternshipsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [category, setCategory] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [savedOnly, setSavedOnly] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const filterTimerRef = useRef(null);

  const [savedIds, setSavedIds] = useLocalStorage('cc_saved_internships', []);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [demoApplied, setDemoApplied] = useState(false);

  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    return () => {
      if (filterTimerRef.current) {
        window.clearTimeout(filterTimerRef.current);
      }
    };
  }, []);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const triggerBriefLoad = (fn) => {
    if (filterTimerRef.current) {
      window.clearTimeout(filterTimerRef.current);
    }
    setIsFiltering(true);
    fn();
    filterTimerRef.current = window.setTimeout(() => {
      setIsFiltering(false);
      filterTimerRef.current = null;
    }, 120);
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const filteredInternships = useMemo(() => {
    const list = INTERNSHIPS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (workMode !== 'All' && item.workMode !== workMode) return false;
      if (savedOnly && !savedIds.includes(item.id)) return false;
      return matchesQuery(searchQuery, [
        item.title,
        item.company,
        item.category,
        item.workMode,
        item.skills,
        item.description,
      ]);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') return b.postedAt.localeCompare(a.postedAt);
      if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
      if (sortBy === 'stipend') {
        const hasA = Boolean(a.stipend);
        const hasB = Boolean(b.stipend);
        if (hasA !== hasB) return hasA ? -1 : 1;
        return a.title.localeCompare(b.title);
      }
      return a.title.localeCompare(b.title);
    });
  }, [category, workMode, sortBy, savedOnly, savedIds, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || category !== 'All' || workMode !== 'All' || savedOnly;

  const resetFilters = () => {
    handleSearchChange('');
    setCategory('All');
    setWorkMode('All');
    setSortBy('newest');
    setSavedOnly(false);
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Briefcase size={15} aria-hidden="true" />
            Internship Hub
          </div>
          <h1 className="page-header__title">Discover Student Internships</h1>
          <p className="page-header__subtitle">
            Search and filter sample technical internships by domain, work mode, required skills,
            and application deadline.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="demo-notice" role="note">
            <div className="demo-notice__content">
              <Info size={18} aria-hidden="true" />
              <span>
                <strong>Sample Demo Data:</strong> These internships are illustrative sample roles
                for portfolio and UI demonstration—not live verified employer openings.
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
            onSearchChange={handleSearchChange}
            searchPlaceholder="Search by role, company, or skill (e.g., React, AWS, SQL)..."
            categories={INTERNSHIP_CATEGORIES}
            selectedCategory={category}
            onCategoryChange={(cat) => triggerBriefLoad(() => setCategory(cat))}
            selectFilters={[
              {
                id: 'work-mode-filter',
                label: 'Work Mode',
                value: workMode,
                options: WORK_MODES,
                onChange: (val) => triggerBriefLoad(() => setWorkMode(val)),
              },
            ]}
            sortOptions={SORT_OPTIONS}
            sortValue={sortBy}
            onSortChange={setSortBy}
            totalCount={INTERNSHIPS.length}
            filteredCount={filteredInternships.length}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {isFiltering ? (
            <LoadingState count={3} />
          ) : filteredInternships.length === 0 ? (
            <EmptyState
              title="No matching sample internships"
              description="Try adjusting your search keywords, work mode, or category filter."
              onAction={resetFilters}
            />
          ) : (
            <div className="grid-3">
              {filteredInternships.map((internship) => (
                <OpportunityCard
                  key={internship.id}
                  internship={internship}
                  isSaved={savedIds.includes(internship.id)}
                  onToggleSave={toggleSave}
                  onSelect={(item) => {
                    setDemoApplied(false);
                    setSelectedInternship(item);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <InternshipDetailModal
        internship={selectedInternship}
        isOpen={Boolean(selectedInternship)}
        onClose={() => setSelectedInternship(null)}
        demoSubmitted={demoApplied}
        onSimulateApply={() => setDemoApplied(true)}
      />
    </>
  );
}
