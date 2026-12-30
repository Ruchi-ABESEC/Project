import { CATEGORY_FILTER_OPTIONS } from '../utils/categories';

/**
 * Live search input and category filter pill bar used on the event discovery HomePage.
 */
export default function EventFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  upcomingOnly,
  onUpcomingToggle,
  onReset,
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedCategory !== 'All' || upcomingOnly;

  return (
    <section className="filters-bar" aria-label="Search and filter events">
      <div className="search-row">
        <div className="search-input-wrap">
          <span className="search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            type="search"
            className="search-input"
            placeholder="Search college events by title..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search events by title"
          />
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <input
            type="checkbox"
            checked={upcomingOnly}
            onChange={(e) => onUpcomingToggle(e.target.checked)}
          />
          Upcoming only
        </label>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
            Clear filters
          </button>
        )}
      </div>

      <div className="category-pills" role="group" aria-label="Filter by category">
        {CATEGORY_FILTER_OPTIONS.map((category) => (
          <button
            key={category}
            type="button"
            className={`pill-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onCategoryChange(category)}
            aria-pressed={selectedCategory === category}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}
