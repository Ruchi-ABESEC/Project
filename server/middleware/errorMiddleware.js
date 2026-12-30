/**
 * Express middleware executed when no route matches the incoming request URL.
 * Creates a structured 404 Error and forwards it to the centralized error handler.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized Express error-handling middleware (4-argument signature required by Express).
 * Normalizes Mongoose validation, duplicate key, ObjectId cast, and JWT errors into clean JSON responses.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'An unexpected server error occurred.';

  // Invalid MongoDB ObjectId (e.g., /api/events/not-an-id)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid resource identifier format.';
  }

  // Mongoose duplicate key violation (e.g., duplicate email or duplicate RSVP)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    if (duplicateFields.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (duplicateFields.includes('event') && duplicateFields.includes('student')) {
      message = 'You have already RSVPed to this event.';
    } else if (duplicateFields.includes('ticketCode')) {
      message = 'Could not generate a unique ticket code. Please try again.';
    } else {
      message = 'A record with these details already exists.';
    }
  }

  // Mongoose schema validation failure: join all field-level messages for readable UI feedback.
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(' ');
  }

  // JWT verification errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please sign in again.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  }

  const responsePayload = {
    success: false,
    message,
  };

  // Expose stack traces only during local development to avoid leaking internals in production.
  if (process.env.NODE_ENV !== 'production') {
    responsePayload.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
};

module.exports = { notFound, errorHandler };
