import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryMeta } from '../utils/categories';
import { formatShortDate, getSeatStatus } from '../utils/formatters';

/**
 * Discovery card summarizing a single event with category badge, schedule,
 * organizer name, and color-coded live seat availability bar.
 */
export default function EventCard({ event }) {
  const [imageError, setImageError] = useState(false);
  const categoryMeta = getCategoryMeta(event.category);
  const seatStatus = getSeatStatus(event.seatCapacity, event.rsvpCount);
  const showImage = Boolean(event.bannerImageUrl) && !imageError;

  return (
    <article className="event-card">
      <div className="event-card-media" style={{ background: categoryMeta.gradient }}>
        {showImage ? (
          <img
            src={event.bannerImageUrl}
            alt={`${event.title} banner`}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="event-banner-fallback">
            <span className="event-banner-fallback-icon" aria-hidden="true">
              {categoryMeta.icon}
            </span>
            <span className="event-banner-fallback-label">{event.category} Event</span>
          </div>
        )}
        <span className={`badge ${categoryMeta.badgeClass} event-card-badge`}>
          {event.category}
        </span>
        <span className="event-card-date-chip">{formatShortDate(event.date)}</span>
      </div>

      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>

        <div className="event-card-meta">
          <div className="event-card-meta-row">
            <span aria-hidden="true">🕒</span>
            <span>{event.time}</span>
          </div>
          <div className="event-card-meta-row">
            <span aria-hidden="true">📍</span>
            <span>{event.venue}</span>
          </div>
        </div>

        <div className="seat-meter">
          <div className="seat-meter-header">
            <span
              style={{
                color:
                  seatStatus.level === 'full'
                    ? 'var(--color-danger)'
                    : seatStatus.level === 'warning'
                    ? 'var(--color-warning)'
                    : 'var(--color-success)',
              }}
            >
              {seatStatus.level === 'full'
                ? 'Sold Out'
                : `${seatStatus.remainingSeats} seat${seatStatus.remainingSeats === 1 ? '' : 's'} left`}
            </span>
            <span className="muted-text">
              {event.rsvpCount}/{event.seatCapacity} booked
            </span>
          </div>
          <div className="seat-bar-track" aria-hidden="true">
            <div
              className={`seat-bar-fill ${seatStatus.level}`}
              style={{ width: `${seatStatus.percentFilled}%` }}
            />
          </div>
        </div>
      </div>

      <div className="event-card-footer">
        <span className="organizer-caption">
          By {event.organizer?.name || 'Campus Organizer'}
        </span>
        <Link to={`/events/${event._id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
}
