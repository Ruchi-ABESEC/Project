import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import eventService from '../services/eventService';
import rsvpService from '../services/rsvpService';
import { getCategoryMeta } from '../utils/categories';
import { extractApiError, formatEventDate, getSeatStatus } from '../utils/formatters';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

/**
 * Detailed view of a single college event showing its banner, description, schedule,
 * venue, organizer info, live remaining seats, and role-aware RSVP / manage controls.
 */
export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isStudent, isOrganizer } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [myRsvp, setMyRsvp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.getEventById(id);
      setEvent(data.event);
      setMyRsvp(data.myRsvp || null);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load this event.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const handleRsvp = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setActionLoading(true);
    setError('');
    try {
      const data = await rsvpService.createRsvp(event._id);
      setMyRsvp({
        _id: data.rsvp._id,
        ticketCode: data.rsvp.ticketCode,
        createdAt: data.rsvp.createdAt,
      });
      // Immediately reflect the incremented RSVP count returned by the server.
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              rsvpCount: prev.rsvpCount + 1,
              remainingSeats:
                typeof data.remainingSeats === 'number'
                  ? data.remainingSeats
                  : Math.max(0, prev.seatCapacity - (prev.rsvpCount + 1)),
            }
          : prev
      );
      showToast(`RSVP confirmed! Pass code: ${data.rsvp.ticketCode}`, 'success');
    } catch (err) {
      setError(extractApiError(err, 'Could not complete your RSVP.'));
      // Refresh event details in case seats sold out concurrently.
      loadEvent();
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!myRsvp) return;

    setActionLoading(true);
    setError('');
    try {
      const data = await rsvpService.cancelRsvp(myRsvp._id);
      setMyRsvp(null);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              rsvpCount: Math.max(0, prev.rsvpCount - 1),
              remainingSeats:
                typeof data.remainingSeats === 'number'
                  ? data.remainingSeats
                  : Math.min(prev.seatCapacity, prev.seatCapacity - Math.max(0, prev.rsvpCount - 1)),
            }
          : prev
      );
      setCancelModalOpen(false);
      showToast('RSVP cancelled and your seat has been restored.', 'info');
    } catch (err) {
      setError(extractApiError(err, 'Failed to cancel your RSVP.'));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-content">
        <Loader message="Loading event details..." />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container page-content">
        <Link to="/" className="back-link">
          ← Back to Events
        </Link>
        <AlertMessage type="error" message={error || 'Event not found.'} />
      </div>
    );
  }

  const categoryMeta = getCategoryMeta(event.category);
  const seatStatus = getSeatStatus(event.seatCapacity, event.rsvpCount);
  const showImage = Boolean(event.bannerImageUrl) && !imageError;
  const isOwner = isOrganizer && user && event.organizer?._id === user._id;

  return (
    <div className="container page-content">
      <Link to="/" className="back-link">
        ← Back to all events
      </Link>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      <div className="detail-layout">
        <div>
          <div className="detail-banner" style={{ background: categoryMeta.gradient }}>
            {showImage ? (
              <img
                src={event.bannerImageUrl}
                alt={`${event.title} banner`}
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
          </div>

          <article className="card detail-content-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className={`badge ${categoryMeta.badgeClass}`}>{event.category}</span>
              <span
                className={`badge ${
                  seatStatus.level === 'full'
                    ? 'badge-danger'
                    : seatStatus.level === 'warning'
                    ? 'badge-workshop'
                    : 'badge-success'
                }`}
              >
                {seatStatus.label}
              </span>
            </div>

            <h1 className="detail-title">{event.title}</h1>
            <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>About this event</h2>
            <p className="detail-description">{event.description}</p>
          </article>
        </div>

        <aside className="card detail-sidebar" aria-label="Event summary and RSVP">
          <div className="info-list">
            <div className="info-item">
              <div className="info-icon" aria-hidden="true">
                📅
              </div>
              <div>
                <div className="info-label">Date</div>
                <div className="info-value">{formatEventDate(event.date)}</div>
              </div>
            </div>

            <div className="info-item">
              <div className="info-icon" aria-hidden="true">
                🕒
              </div>
              <div>
                <div className="info-label">Schedule</div>
                <div className="info-value">{event.time}</div>
              </div>
            </div>

            <div className="info-item">
              <div className="info-icon" aria-hidden="true">
                📍
              </div>
              <div>
                <div className="info-label">Venue</div>
                <div className="info-value">{event.venue}</div>
              </div>
            </div>

            <div className="info-item">
              <div className="info-icon" aria-hidden="true">
                👤
              </div>
              <div>
                <div className="info-label">Organized By</div>
                <div className="info-value">{event.organizer?.name || 'Campus Organizer'}</div>
                {event.organizer?.email && (
                  <div className="muted-text" style={{ fontSize: '0.82rem' }}>
                    {event.organizer.email}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="seat-meter">
            <div className="seat-meter-header">
              <span>
                {seatStatus.level === 'full'
                  ? '0 seats remaining'
                  : `${seatStatus.remainingSeats} seat${
                      seatStatus.remainingSeats === 1 ? '' : 's'
                    } remaining`}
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

          {myRsvp ? (
            <div className="rsvp-confirmed-box">
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#065f46' }}>
                ✓ YOU ARE REGISTERED
              </div>
              <div className="rsvp-confirmed-code">{myRsvp.ticketCode}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                <Link to="/my-tickets" className="btn btn-primary btn-sm btn-block">
                  View in My Tickets
                </Link>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm btn-block"
                  onClick={() => setCancelModalOpen(true)}
                  disabled={actionLoading}
                >
                  Cancel RSVP
                </button>
              </div>
            </div>
          ) : isOwner ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link
                to={`/organizer/events/${event._id}/edit`}
                className="btn btn-primary btn-block"
              >
                Edit Event
              </Link>
              <Link to="/organizer/dashboard" className="btn btn-secondary btn-block">
                Open Dashboard
              </Link>
            </div>
          ) : isOrganizer ? (
            <AlertMessage
              type="info"
              message="You are signed in as an organizer. Switch to a student account to RSVP to events."
            />
          ) : isStudent ? (
            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              disabled={actionLoading || seatStatus.level === 'full'}
              onClick={handleRsvp}
            >
              {seatStatus.level === 'full'
                ? 'Sold Out — No Seats Left'
                : actionLoading
                ? 'Confirming Seat...'
                : 'RSVP & Get Ticket'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              onClick={handleRsvp}
              disabled={seatStatus.level === 'full'}
            >
              {seatStatus.level === 'full' ? 'Sold Out' : 'Log in to RSVP'}
            </button>
          )}
        </aside>
      </div>

      <ConfirmModal
        isOpen={cancelModalOpen}
        title="Cancel your RSVP?"
        message={`Your entry pass (${myRsvp?.ticketCode || ''}) will be deactivated and your seat will be released for other students.`}
        confirmLabel="Yes, Cancel RSVP"
        loading={actionLoading}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
}
