const crypto = require('crypto');
const {
  TICKET_CODE_PREFIX,
  TICKET_CODE_LENGTH,
  TICKET_CODE_CHARSET,
} = require('../config/constants');

/**
 * Generates a cryptographically random, human-friendly EventHub ticket code (e.g., EH-7K4M9P).
 * Uses Node's crypto.randomInt instead of Math.random to avoid predictable pass codes.
 */
const generateTicketCode = () => {
  let randomPart = '';

  for (let i = 0; i < TICKET_CODE_LENGTH; i += 1) {
    const randomIndex = crypto.randomInt(0, TICKET_CODE_CHARSET.length);
    randomPart += TICKET_CODE_CHARSET[randomIndex];
  }

  return `${TICKET_CODE_PREFIX}-${randomPart}`;
};

module.exports = generateTicketCode;
