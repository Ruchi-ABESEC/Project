// Shared domain constants for EventHub backend.
// Keeping roles and categories centralized prevents typos across schemas, validators, and controllers.

const USER_ROLES = Object.freeze({
  STUDENT: 'student',
  ORGANIZER: 'organizer',
});

// Allowed college event categories enforced by Mongoose enum and request validation.
const EVENT_CATEGORIES = Object.freeze([
  'Tech',
  'Cultural',
  'Sports',
  'Workshop',
  'Seminar',
]);

// Prefix and character set used when generating unique RSVP pass codes (e.g., EH-A7K9M2).
// Visually ambiguous characters (0, O, 1, I) are omitted so codes are easy to read aloud at check-in.
const TICKET_CODE_PREFIX = 'EH';
const TICKET_CODE_LENGTH = 6;
const TICKET_CODE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// JWT lifetime for authenticated sessions.
const JWT_EXPIRES_IN = '7d';

// Default banner image applied when an organizer leaves the banner URL blank.
const DEFAULT_BANNER_URL = '';

module.exports = {
  USER_ROLES,
  EVENT_CATEGORIES,
  TICKET_CODE_PREFIX,
  TICKET_CODE_LENGTH,
  TICKET_CODE_CHARSET,
  JWT_EXPIRES_IN,
  DEFAULT_BANNER_URL,
};
