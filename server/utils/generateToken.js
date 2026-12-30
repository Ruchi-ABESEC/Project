const jwt = require('jsonwebtoken');
const { JWT_EXPIRES_IN } = require('../config/constants');

/**
 * Generates a signed JSON Web Token embedding the user's id and role.
 * Including role in the payload allows quick inspection, while auth middleware still loads
 * the fresh user record from MongoDB to enforce revoked/updated accounts.
 */
const generateToken = (userId, role) => {
  const secret = process.env.JWT_SECRET;

  // Fail explicitly if JWT_SECRET is not configured instead of signing with an insecure fallback.
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }

  return jwt.sign({ id: userId, role }, secret, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

module.exports = generateToken;
