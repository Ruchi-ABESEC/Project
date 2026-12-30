const mongoose = require('mongoose');

// RSVP schema linking a student to an event with a unique pass/ticket code (e.g., EH-A7K9M2).
const rsvpSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    ticketCode: {
      type: String,
      required: [true, 'Ticket code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Database-level unique compound index guarantees a student can never hold duplicate RSVPs
// for the same event, even if two requests arrive at the exact same millisecond.
rsvpSchema.index({ event: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Rsvp', rsvpSchema);
