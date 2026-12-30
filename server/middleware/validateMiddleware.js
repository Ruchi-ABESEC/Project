const mongoose = require('mongoose');
const { EVENT_CATEGORIES, USER_ROLES } = require('../config/constants');

/**
 * Helper to create a 400 Bad Request error with a descriptive validation message.
 */
const badRequest = (message) => {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
};

/**
 * Validates HTTP(S) banner URLs while allowing blank strings (optional field).
 */
const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_err) {
    return false;
  }
};

/**
 * Validates registration request payload before touching the database.
 */
const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || String(name).trim().length < 2) {
    return next(badRequest('Full name must be at least 2 characters long.'));
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return next(badRequest('Please provide a valid email address.'));
  }

  if (!password || String(password).length < 6) {
    return next(badRequest('Password must be at least 6 characters long.'));
  }

  if (role && !Object.values(USER_ROLES).includes(role)) {
    return next(badRequest('Role must be either "student" or "organizer".'));
  }

  return next();
};

/**
 * Validates login credentials payload.
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(badRequest('Both email and password are required.'));
  }

  return next();
};

/**
 * Validates event create/update request payloads.
 * Uses `isUpdate` to allow partial updates on PUT requests while still validating provided fields.
 */
const validateEventPayload = (isUpdate = false) => (req, res, next) => {
  const { title, description, category, date, time, venue, bannerImageUrl, seatCapacity } =
    req.body;

  if (!isUpdate || title !== undefined) {
    if (!title || String(title).trim().length < 3) {
      return next(badRequest('Event title must be at least 3 characters long.'));
    }
  }

  if (!isUpdate || description !== undefined) {
    if (!description || String(description).trim().length < 10) {
      return next(badRequest('Event description must be at least 10 characters long.'));
    }
  }

  if (!isUpdate || category !== undefined) {
    if (!EVENT_CATEGORIES.includes(category)) {
      return next(
        badRequest(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`)
      );
    }
  }

  if (!isUpdate || date !== undefined) {
    const parsedDate = new Date(date);
    if (!date || Number.isNaN(parsedDate.getTime())) {
      return next(badRequest('Please provide a valid event date.'));
    }
  }

  if (!isUpdate || time !== undefined) {
    if (!time || String(time).trim().length < 2) {
      return next(badRequest('Please provide the event time (e.g., 10:00 AM - 12:30 PM).'));
    }
  }

  if (!isUpdate || venue !== undefined) {
    if (!venue || String(venue).trim().length < 2) {
      return next(badRequest('Please provide the event venue.'));
    }
  }

  if (bannerImageUrl !== undefined && String(bannerImageUrl).trim() !== '') {
    if (!isValidHttpUrl(String(bannerImageUrl).trim())) {
      return next(badRequest('Banner image URL must start with http:// or https://.'));
    }
  }

  if (!isUpdate || seatCapacity !== undefined) {
    const numericCapacity = Number(seatCapacity);
    if (!Number.isInteger(numericCapacity) || numericCapacity < 1 || numericCapacity > 10000) {
      return next(badRequest('Seat capacity must be a whole number between 1 and 10,000.'));
    }
  }

  return next();
};

/**
 * Validates that a route parameter (or body field) is a syntactically valid MongoDB ObjectId.
 */
const validateObjectId = (paramName) => (req, res, next) => {
  const value = req.params[paramName] || req.body[paramName];
  if (!value || !mongoose.Types.ObjectId.isValid(value)) {
    return next(badRequest(`Invalid ${paramName} identifier.`));
  }
  return next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateEventPayload,
  validateObjectId,
};
