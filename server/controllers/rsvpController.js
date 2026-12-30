const Event = require('../models/Event');
const Rsvp = require('../models/Rsvp');
const generateTicketCode = require('../utils/generateTicketCode');

// Maximum attempts when retrying a ticket code collision (probability is astronomically small).
const MAX_TICKET_RETRIES = 5;

/**
 * @desc    Create a student RSVP for an event with atomic seat-capacity enforcement
 * @route   POST /api/rsvps
 * @access  Private (Student only)
 */
const createRsvp = async (req, res, next) => {
  const { eventId } = req.body;
  const studentId = req.user._id;
  let seatReserved = false;

  try {
    // Fast pre-check for duplicate RSVP to provide immediate friendly feedback.
    const existingRsvp = await Rsvp.findOne({ event: eventId, student: studentId });
    if (existingRsvp) {
      const error = new Error('You have already RSVPed to this event.');
      error.statusCode = 409;
      return next(error);
    }

    // ATOMIC SEAT CHECK & INCREMENT:
    // MongoDB evaluates the filter and updates `rsvpCount` as a single indivisible operation.
    // Even if 50 students click "RSVP" at the exact same instant when 1 seat remains,
    // only one document update succeeds and the rest see zero matching documents (preventing overbooking).
    // Works on standalone MongoDB instances as well as replica sets without needing multi-doc transactions.
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        $expr: { $lt: ['$rsvpCount', '$seatCapacity'] },
      },
      { $inc: { rsvpCount: 1 } },
      { new: true }
    );

    if (!updatedEvent) {
      // Distinguish between a non-existent event (404) and a sold-out event (409).
      const eventExists = await Event.exists({ _id: eventId });
      const error = new Error(
        eventExists ? 'Sorry, this event is sold out. No seats remaining.' : 'Event not found.'
      );
      error.statusCode = eventExists ? 409 : 404;
      return next(error);
    }

    seatReserved = true;

    // Create the RSVP pass with a unique EH-XXXXXX code, retrying only on ticketCode collisions.
    let rsvp = null;
    for (let attempt = 1; attempt <= MAX_TICKET_RETRIES; attempt += 1) {
      try {
        rsvp = await Rsvp.create({
          event: eventId,
          student: studentId,
          ticketCode: generateTicketCode(),
        });
        break;
      } catch (createErr) {
        const isTicketCollision =
          createErr.code === 11000 && createErr.keyPattern && createErr.keyPattern.ticketCode;
        if (isTicketCollision && attempt < MAX_TICKET_RETRIES) {
          continue;
        }
        throw createErr;
      }
    }

    // Populate event details so the client can immediately render the generated pass.
    await rsvp.populate({
      path: 'event',
      populate: { path: 'organizer', select: 'name email' },
    });

    return res.status(201).json({
      success: true,
      message: 'RSVP confirmed! Your event ticket has been generated.',
      rsvp,
      remainingSeats: updatedEvent.remainingSeats,
    });
  } catch (error) {
    // COMPENSATING ROLLBACK:
    // If a seat was atomically reserved but Rsvp.create failed (for example, a concurrent duplicate
    // RSVP race caught by the unique compound index), decrement rsvpCount back down so seats stay accurate.
    if (seatReserved) {
      await Event.findOneAndUpdate(
        { _id: eventId, rsvpCount: { $gt: 0 } },
        { $inc: { rsvpCount: -1 } }
      );
    }
    return next(error);
  }
};

/**
 * @desc    Retrieve all RSVP tickets belonging to the logged-in student
 * @route   GET /api/rsvps/my-tickets
 * @access  Private (Student only)
 */
const getMyTickets = async (req, res, next) => {
  try {
    const tickets = await Rsvp.find({ student: req.user._id })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    // Guard against any rare orphaned record whose event was removed externally.
    const validTickets = tickets.filter((ticket) => Boolean(ticket.event));

    return res.status(200).json({
      success: true,
      count: validTickets.length,
      tickets: validTickets,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Cancel a student's RSVP and restore the available seat count atomically
 * @route   DELETE /api/rsvps/:id
 * @access  Private (Student & ticket owner only)
 */
const cancelRsvp = async (req, res, next) => {
  try {
    // Atomic findOneAndDelete ensures a double-click cannot cancel the same ticket twice
    // and accidentally decrement rsvpCount by 2.
    const deletedRsvp = await Rsvp.findOneAndDelete({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!deletedRsvp) {
      const error = new Error('RSVP ticket not found or you are not authorized to cancel it.');
      error.statusCode = 404;
      return next(error);
    }

    // Restore the freed seat while guarding against negative counts.
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: deletedRsvp.event, rsvpCount: { $gt: 0 } },
      { $inc: { rsvpCount: -1 } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'RSVP cancelled and your seat has been released.',
      cancelledTicketCode: deletedRsvp.ticketCode,
      eventId: deletedRsvp.event,
      remainingSeats: updatedEvent ? updatedEvent.remainingSeats : null,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get attendee list for an event owned by the logged-in organizer
 * @route   GET /api/rsvps/event/:eventId/attendees
 * @access  Private (Organizer & event owner only)
 */
const getEventAttendees = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      const error = new Error('Event not found.');
      error.statusCode = 404;
      return next(error);
    }

    // Restrict attendee emails/names strictly to the organizer who owns the event.
    if (event.organizer.toString() !== req.user._id.toString()) {
      const error = new Error('You are not authorized to view attendees for this event.');
      error.statusCode = 403;
      return next(error);
    }

    const attendees = await Rsvp.find({ event: event._id })
      .populate('student', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      event: {
        id: event._id,
        title: event.title,
        date: event.date,
        time: event.time,
        venue: event.venue,
        seatCapacity: event.seatCapacity,
        rsvpCount: event.rsvpCount,
        remainingSeats: event.remainingSeats,
      },
      count: attendees.length,
      attendees: attendees.map((item) => ({
        rsvpId: item._id,
        ticketCode: item.ticketCode,
        registeredAt: item.createdAt,
        student: item.student,
      })),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createRsvp,
  getMyTickets,
  cancelRsvp,
  getEventAttendees,
};
