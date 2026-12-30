const Event = require('../models/Event');
const Rsvp = require('../models/Rsvp');
const { EVENT_CATEGORIES } = require('../config/constants');

/**
 * Escapes special regex characters so user search queries are matched safely as literal text
 * (prevents unintended regex errors or ReDoS attacks).
 */
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Browse events with optional live title search, category filter, and upcoming filter
 * @route   GET /api/events
 * @access  Public
 */
const getEvents = async (req, res, next) => {
  try {
    const { search = '', category = 'All', upcoming = 'false' } = req.query;
    const filter = {};

    // Filter by category when a specific valid category is selected.
    if (category && category !== 'All') {
      if (!EVENT_CATEGORIES.includes(category)) {
        const error = new Error(`Invalid category filter: ${category}`);
        error.statusCode = 400;
        return next(error);
      }
      filter.category = category;
    }

    // Case-insensitive title search (sanitized against regex injection).
    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      filter.title = { $regex: escapeRegex(trimmedSearch), $options: 'i' };
    }

    // Optionally hide events whose date has already passed (starts from beginning of today).
    if (upcoming === 'true') {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      filter.date = { $gte: startOfToday };
    }

    // Sort chronologically so students see the soonest upcoming events first.
    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ date: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single event details, plus the logged-in student's RSVP status if authenticated
 * @route   GET /api/events/:id
 * @access  Public (enhanced with optionalAuth)
 */
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');

    if (!event) {
      const error = new Error('Event not found.');
      error.statusCode = 404;
      return next(error);
    }

    // If a student is signed in, include their RSVP pass so the UI can show "Already Registered".
    let myRsvp = null;
    if (req.user && req.user.role === 'student') {
      myRsvp = await Rsvp.findOne({ event: event._id, student: req.user._id }).select(
        '_id ticketCode createdAt'
      );
    }

    return res.status(200).json({
      success: true,
      event,
      myRsvp,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new college event
 * @route   POST /api/events
 * @access  Private (Organizer only)
 */
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      bannerImageUrl = '',
      seatCapacity,
    } = req.body;

    const event = await Event.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category,
      date: new Date(date),
      time: String(time).trim(),
      venue: String(venue).trim(),
      bannerImageUrl: String(bannerImageUrl).trim(),
      seatCapacity: Number(seatCapacity),
      // Always bind ownership to the authenticated organizer, never trusting a client-supplied user ID.
      organizer: req.user._id,
    });

    await event.populate('organizer', 'name email');

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update an existing event owned by the logged-in organizer
 * @route   PUT /api/events/:id
 * @access  Private (Organizer & event owner only)
 */
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      const error = new Error('Event not found.');
      error.statusCode = 404;
      return next(error);
    }

    // Enforce ownership so one organizer cannot edit another organizer's events.
    if (event.organizer.toString() !== req.user._id.toString()) {
      const error = new Error('You are not authorized to edit this event.');
      error.statusCode = 403;
      return next(error);
    }

    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      bannerImageUrl,
      seatCapacity,
    } = req.body;

    // Prevent shrinking capacity below the number of seats already confirmed via RSVP.
    if (seatCapacity !== undefined) {
      const newCapacity = Number(seatCapacity);
      if (newCapacity < event.rsvpCount) {
        const error = new Error(
          `Seat capacity cannot be less than the ${event.rsvpCount} confirmed RSVP(s).`
        );
        error.statusCode = 400;
        return next(error);
      }
      event.seatCapacity = newCapacity;
    }

    if (title !== undefined) event.title = String(title).trim();
    if (description !== undefined) event.description = String(description).trim();
    if (category !== undefined) event.category = category;
    if (date !== undefined) event.date = new Date(date);
    if (time !== undefined) event.time = String(time).trim();
    if (venue !== undefined) event.venue = String(venue).trim();
    if (bannerImageUrl !== undefined) event.bannerImageUrl = String(bannerImageUrl).trim();

    await event.save();
    await event.populate('organizer', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete an event and clean up all associated RSVPs
 * @route   DELETE /api/events/:id
 * @access  Private (Organizer & event owner only)
 */
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      const error = new Error('Event not found.');
      error.statusCode = 404;
      return next(error);
    }

    // Only the organizer who created the event may delete it.
    if (event.organizer.toString() !== req.user._id.toString()) {
      const error = new Error('You are not authorized to delete this event.');
      error.statusCode = 403;
      return next(error);
    }

    // Cascade delete RSVP records so students do not retain orphaned tickets for a removed event.
    const removedRsvps = await Rsvp.deleteMany({ event: event._id });
    await event.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
      removedRsvpCount: removedRsvps.deletedCount,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Fetch all events created by the logged-in organizer along with dashboard KPI stats
 * @route   GET /api/events/organizer/my-events
 * @access  Private (Organizer only)
 */
const getOrganizerEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ date: 1, createdAt: -1 });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Aggregate dashboard summary numbers server-side so KPI cards are always consistent.
    const stats = events.reduce(
      (acc, event) => {
        acc.totalEvents += 1;
        acc.totalRsvps += event.rsvpCount;
        acc.totalCapacity += event.seatCapacity;
        if (new Date(event.date) >= startOfToday) {
          acc.upcomingEvents += 1;
        }
        return acc;
      },
      { totalEvents: 0, totalRsvps: 0, totalCapacity: 0, upcomingEvents: 0 }
    );

    return res.status(200).json({
      success: true,
      stats,
      events,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getOrganizerEvents,
};
