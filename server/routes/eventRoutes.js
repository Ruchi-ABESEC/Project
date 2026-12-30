const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getOrganizerEvents,
} = require('../controllers/eventController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { validateEventPayload, validateObjectId } = require('../middleware/validateMiddleware');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();

// IMPORTANT: Define specific static routes BEFORE dynamic "/:id" routes so Express does not
// interpret "organizer" as an event ObjectId.

// GET /api/events/organizer/my-events — Organizer dashboard events and KPI stats
router.get(
  '/organizer/my-events',
  protect,
  authorize(USER_ROLES.ORGANIZER),
  getOrganizerEvents
);

// GET /api/events — Public event discovery with search (?search=) & category filter (?category=)
router.get('/', getEvents);

// POST /api/events — Create a new event (organizers only)
router.post(
  '/',
  protect,
  authorize(USER_ROLES.ORGANIZER),
  validateEventPayload(false),
  createEvent
);

// GET /api/events/:id — Public event detail; optionalAuth attaches student's RSVP pass if signed in
router.get('/:id', validateObjectId('id'), optionalAuth, getEventById);

// PUT /api/events/:id — Edit an existing event (owner organizer only)
router.put(
  '/:id',
  protect,
  authorize(USER_ROLES.ORGANIZER),
  validateObjectId('id'),
  validateEventPayload(true),
  updateEvent
);

// DELETE /api/events/:id — Delete an event and its associated RSVPs (owner organizer only)
router.delete(
  '/:id',
  protect,
  authorize(USER_ROLES.ORGANIZER),
  validateObjectId('id'),
  deleteEvent
);

module.exports = router;
