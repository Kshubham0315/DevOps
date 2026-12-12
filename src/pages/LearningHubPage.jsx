import React, { useState, useMemo } from 'react';
import { BookOpen, Bookmark, CheckCircle2 } from 'lucide-react';
import { FilterPanel } from '../components/FilterPanel';
import { ResourceCard } from '../components/ResourceCard';
import { EmptyState } from '../components/StateFeedback';
import {
  LEARNING_RESOURCES,
  LEARNING_CATEGORIES,
  LEARNING_LEVELS,
} from '../data/resources';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { matchesQuery } from '../utils/filters';

export function LearningHubPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useLocalStorage('cc_saved_resources', []);

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const filteredResources = useMemo(() => {
    return LEARNING_RESOURCES.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (difficulty !== 'All' && item.difficulty !== difficulty) return false;
      if (savedOnly && !savedIds.includes(item.id)) return false;
      return matchesQuery(searchQuery, [
        item.title,
        item.description,
        item.category,
        item.provider,
        item.difficulty,
      ]);
    });
  }, [category, difficulty, savedOnly, savedIds, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || category !== 'All' || difficulty !== 'All' || savedOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('All');
    setDifficulty('All');
    setSavedOnly(false);
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <BookOpen size={15} aria-hidden="true" />
            Learning Hub
          </div>
          <h1 className="page-header__title">Technical Learning Resources</h1>
          <p className="page-header__subtitle">
            Curated official documentation, crash courses, and interactive guides across 8 core
            engineering and cloud domains.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1.25rem',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: 'var(--text-sm)',
                color: 'var(--color-success-text)',
                backgroundColor: 'var(--color-success-bg)',
                padding: '0.45rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 500,
              }}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              All external links point to official documentation &amp; free public learning portals.
            </div>

            <button
              type="button"
              className={`btn btn--sm ${savedOnly ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setSavedOnly((prev) => !prev)}
              aria-pressed={savedOnly}
            >
              <Bookmark size={14} aria-hidden="true" />
              Bookmarked ({savedIds.length})
            </button>
          </div>

          <FilterPanel
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search resources by topic, provider, or keyword..."
            categories={LEARNING_CATEGORIES}
            selectedCategory={category}
            onCategoryChange={setCategory}
            selectFilters={[
              {
                id: 'difficulty-filter',
                label: 'Difficulty',
                value: difficulty,
                options: LEARNING_LEVELS,
                onChange: setDifficulty,
              },
            ]}
            totalCount={LEARNING_RESOURCES.length}
            filteredCount={filteredResources.length}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {filteredResources.length === 0 ? (
            <EmptyState
              title="No matching learning resources"
              description="Try clearing your search or selecting a different category or difficulty level."
              onAction={resetFilters}
            />
          ) : (
            <div className="grid-3">
              {filteredResources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  isSaved={savedIds.includes(resource.id)}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
