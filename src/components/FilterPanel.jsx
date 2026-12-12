import React from 'react';
import { RotateCcw } from 'lucide-react';
import { SearchBar } from './SearchBar';
import './FilterPanel.css';

export function FilterPanel({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  categories,
  selectedCategory,
  onCategoryChange,
  selectFilters = [],
  sortOptions = [],
  sortValue,
  onSortChange,
  totalCount,
  filteredCount,
  onReset,
  hasActiveFilters,
}) {
  return (
    <section className="filter-panel" aria-label="Search and filter controls">
      <div className="filter-panel__top">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          label={searchPlaceholder}
        />

        <div className="filter-panel__controls">
          {selectFilters.map((filter) => (
            <div key={filter.id} className="filter-panel__select-group">
              <label htmlFor={filter.id} className="filter-panel__label">
                {filter.label}
              </label>
              <select
                id={filter.id}
                className="filter-panel__select"
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
              >
                {filter.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {sortOptions.length > 0 && (
            <div className="filter-panel__select-group">
              <label htmlFor="sort-select" className="filter-panel__label">
                Sort
              </label>
              <select
                id="sort-select"
                className="filter-panel__select"
                value={sortValue}
                onChange={(e) => onSortChange(e.target.value)}
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {categories && categories.length > 0 && (
        <div className="filter-panel__pills" role="group" aria-label="Category filter">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill${selectedCategory === cat ? ' filter-pill--active' : ''}`}
              aria-pressed={selectedCategory === cat}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="filter-panel__footer">
        <span>
          Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong> items
        </span>
        {hasActiveFilters && onReset && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>
            <RotateCcw size={13} aria-hidden="true" />
            Reset filters
          </button>
        )}
      </div>
    </section>
  );
}
