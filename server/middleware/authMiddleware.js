const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Extracts a Bearer token from the Authorization header if present.
 */
const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

/**
 * Authentication guard middleware.
 * Verifies the JWT, loads the corresponding user from MongoDB, and attaches it to req.user.
 * Rejects missing, malformed, expired, or orphaned tokens with 401 Unauthorized.
 */
const protect = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);

    if (!token) {
      const error = new Error('Authentication required. Please log in to continue.');
      error.statusCode = 401;
      return next(error);
    }

    // Verify signature and expiration using the server-side secret.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm the user still exists so deleted accounts cannot continue using old tokens.
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      const error = new Error('The account associated with this token no longer exists.');
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Optional authentication middleware for public endpoints (such as Event Detail).
 * If a valid Bearer token is provided, attaches req.user so the response can indicate whether
 * the signed-in student has already RSVPed; otherwise proceeds anonymously without failing.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user) {
      req.user = user;
    }
  } catch (_err) {
    // Intentionally ignore invalid tokens on public routes so guests can still view events.
  }

  return next();
};

/**
 * Role-based authorization middleware factory.
 * Must be placed AFTER `protect` in the middleware chain so req.user is populated.
 *
 * Example: router.post('/', protect, authorize('organizer'), createEvent);
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    const error = new Error('Authentication required.');
    error.statusCode = 401;
    return next(error);
  }

  if (!allowedRoles.includes(req.user.role)) {
    const error = new Error(
      `Access denied. This action requires the ${allowedRoles.join(' or ')} role.`
    );
    error.statusCode = 403;
    return next(error);
  }

  return next();
};

module.exports = { protect, optionalAuth, authorize };
