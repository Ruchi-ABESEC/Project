const express = require('express');
const {
  createRsvp,
  getMyTickets,
  cancelRsvp,
  getEventAttendees,
} = require('../controllers/rsvpController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

// All RSVP routes require an authenticated user.
router.use(protect);

// GET /api/rsvps/my-tickets — List all active RSVP passes for the logged-in student
router.get('/my-tickets', authorize(USER_ROLES.STUDENT), getMyTickets);

// POST /api/rsvps — Reserve a seat and generate a unique EH-XXXXXX ticket code
router.post('/', authorize(USER_ROLES.STUDENT), validateObjectId('eventId'), createRsvp);

// DELETE /api/rsvps/:id — Cancel an RSVP and atomically release the reserved seat
router.delete('/:id', authorize(USER_ROLES.STUDENT), validateObjectId('id'), cancelRsvp);

// GET /api/rsvps/event/:eventId/attendees — View attendee list (event's organizer only)
router.get(
  '/event/:eventId/attendees',
  authorize(USER_ROLES.ORGANIZER),
  validateObjectId('eventId'),
  getEventAttendees
);

module.exports = router;
