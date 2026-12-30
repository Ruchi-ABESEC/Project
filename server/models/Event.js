const mongoose = require('mongoose');
const { EVENT_CATEGORIES, DEFAULT_BANNER_URL } = require('../config/constants');

// Event schema representing a college event hosted by an organizer.
// Stores rsvpCount alongside seatCapacity so seat checks can be performed atomically via findOneAndUpdate.
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
      },
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
      trim: true,
      maxlength: [40, 'Time description cannot exceed 40 characters'],
    },
    venue: {
      type: String,
      required: [true, 'Event venue is required'],
      trim: true,
      maxlength: [150, 'Venue cannot exceed 150 characters'],
    },
    bannerImageUrl: {
      type: String,
      trim: true,
      default: DEFAULT_BANNER_URL,
    },
    seatCapacity: {
      type: Number,
      required: [true, 'Seat capacity is required'],
      min: [1, 'Seat capacity must be at least 1'],
      max: [10000, 'Seat capacity cannot exceed 10,000'],
      validate: {
        validator: Number.isInteger,
        message: 'Seat capacity must be a whole number',
      },
    },
    // Track confirmed RSVPs directly on the Event document for race-condition-safe capacity checks.
    rsvpCount: {
      type: Number,
      default: 0,
      min: [0, 'RSVP count cannot be negative'],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer reference is required'],
      index: true,
    },
  },
  {
    timestamps: true,
    // Expose computed virtual fields (remainingSeats, isFull) whenever serialized to API JSON.
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field calculating seats still open for student RSVPs.
eventSchema.virtual('remainingSeats').get(function getRemainingSeats() {
  return Math.max(0, this.seatCapacity - this.rsvpCount);
});

// Virtual boolean flag simplifying sold-out checks on both backend and frontend.
eventSchema.virtual('isFull').get(function getIsFull() {
  return this.rsvpCount >= this.seatCapacity;
});

// Compound indexes speed up category + date discovery queries and title search.
eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ title: 'text', venue: 'text' });

module.exports = mongoose.model('Event', eventSchema);
