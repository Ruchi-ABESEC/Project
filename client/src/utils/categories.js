// Shared event category metadata keeping filter pills, form selects, and badge colors in sync.
export const EVENT_CATEGORIES = ['Tech', 'Cultural', 'Sports', 'Workshop', 'Seminar'];

export const CATEGORY_FILTER_OPTIONS = ['All', ...EVENT_CATEGORIES];

export const CATEGORY_META = {
  Tech: { badgeClass: 'badge-tech', icon: '💻', gradient: 'linear-gradient(135deg, #4338ca, #2563eb)' },
  Cultural: { badgeClass: 'badge-cultural', icon: '🎭', gradient: 'linear-gradient(135deg, #be185d, #7c3aed)' },
  Sports: { badgeClass: 'badge-sports', icon: '🏆', gradient: 'linear-gradient(135deg, #047857, #0ea5e9)' },
  Workshop: { badgeClass: 'badge-workshop', icon: '🛠️', gradient: 'linear-gradient(135deg, #b45309, #d97706)' },
  Seminar: { badgeClass: 'badge-seminar', icon: '🎤', gradient: 'linear-gradient(135deg, #0369a1, #4f46e5)' },
};

/**
 * Returns visual styling metadata for a given category, falling back cleanly for unknown values.
 */
export const getCategoryMeta = (category) =>
  CATEGORY_META[category] || {
    badgeClass: 'badge-tech',
    icon: '🎉',
    gradient: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
  };
