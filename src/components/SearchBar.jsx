import React from 'react';
import { Search, X } from 'lucide-react';
import './SearchBar.css';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  label = 'Search',
  onSubmit,
  submitLabel,
}) {
  const inputId = React.useId();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  const content = (
    <div className="search-bar">
      <Search size={18} className="search-bar__icon" aria-hidden="true" />
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        id={inputId}
        type="search"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
      {submitLabel && (
        <button type="submit" className="btn btn--primary btn--sm">
          {submitLabel}
        </button>
      )}
    </div>
  );

  if (onSubmit) {
    return (
      <form onSubmit={handleSubmit} role="search" style={{ width: '100%' }}>
        {content}
      </form>
    );
  }

  return content;
}
