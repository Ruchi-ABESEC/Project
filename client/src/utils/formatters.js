/**
 * Formats an ISO date string into a readable campus event date (e.g., "Sat, 15 Mar 2027").
 */
export const formatEventDate = (isoDate) => {
  if (!isoDate) return 'TBD';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Formats an ISO date into a compact badge string (e.g., "15 MAR").
 */
export const formatShortDate = (isoDate) => {
  if (!isoDate) return 'TBD';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date
    .toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
    .toUpperCase();
};

/**
 * Converts a Date/ISO string into YYYY-MM-DD format required by HTML <input type="date">.
 */
export const toDateInputValue = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

/**
 * Formats a registration timestamp for ticket cards and attendee tables.
 */
export const formatTimestamp = (isoDate) => {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/**
 * Computes seat utilization metrics and urgency state for progress bars and badges.
 */
export const getSeatStatus = (seatCapacity = 0, rsvpCount = 0) => {
  const safeCapacity = Math.max(1, Number(seatCapacity) || 1);
  const safeRsvp = Math.max(0, Number(rsvpCount) || 0);
  const remainingSeats = Math.max(0, safeCapacity - safeRsvp);
  const percentFilled = Math.min(100, Math.round((safeRsvp / safeCapacity) * 100));

  if (remainingSeats === 0) {
    return { remainingSeats, percentFilled: 100, level: 'full', label: 'Sold Out' };
  }
  if (percentFilled >= 80 || remainingSeats <= 5) {
    return { remainingSeats, percentFilled, level: 'warning', label: 'Filling Fast' };
  }
  return { remainingSeats, percentFilled, level: 'open', label: 'Open' };
};

/**
 * Extracts a clear, user-friendly message from an Axios error or generic JS Error.
 */
export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Unable to reach the EventHub server. Please verify the API is running.';
  }
  return error?.message || fallback;
};

/**
 * Generates up to two uppercase initials for user avatar chips.
 */
export const getUserInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
