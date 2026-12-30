import { Link } from 'react-router-dom';
import { getCategoryMeta } from '../utils/categories';
import { formatEventDate, formatTimestamp } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

/**
 * Digital event pass card displayed on the student's "My Tickets" page.
 * Shows the unique EH-XXXXXX pass code, event metadata, copy-to-clipboard, and cancel action.
 */
export default function TicketCard({ ticket, onRequestCancel }) {
  const { showToast } = useToast();
  const { event } = ticket;
  const categoryMeta = getCategoryMeta(event.category);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticketCode);
      showToast(`Copied ticket code ${ticket.ticketCode}`, 'success');
    } catch (_err) {
      showToast(`Ticket code: ${ticket.ticketCode}`, 'info');
    }
  };

  return (
    <article className="ticket-card">
      <div className="ticket-top">
        <div className="ticket-header">
          <div>
            <span className={`badge ${categoryMeta.badgeClass}`}>{event.category}</span>
            <h3 style={{ marginTop: 10, fontSize: '1.18rem' }}>
              <Link to={`/events/${event._id}`} style={{ color: 'inherit' }}>
                {event.title}
              </Link>
            </h3>
          </div>
          <span className="badge badge-success">Confirmed</span>
        </div>

        <div className="event-card-meta" style={{ marginTop: 4 }}>
          <div className="event-card-meta-row">
            <span aria-hidden="true">📅</span>
            <span>{formatEventDate(event.date)}</span>
          </div>
          <div className="event-card-meta-row">
            <span aria-hidden="true">🕒</span>
            <span>{event.time}</span>
          </div>
          <div className="event-card-meta-row">
            <span aria-hidden="true">📍</span>
            <span>{event.venue}</span>
          </div>
          <div className="event-card-meta-row">
            <span aria-hidden="true">👤</span>
            <span>Host: {event.organizer?.name || 'Campus Organizer'}</span>
          </div>
        </div>

        <span className="muted-text" style={{ fontSize: '0.78rem' }}>
          Booked on {formatTimestamp(ticket.createdAt)}
        </span>
      </div>

      <div className="ticket-divider" aria-hidden="true" />

      <div className="ticket-bottom">
        <div className="ticket-code-box">
          <span className="ticket-code-label">Entry Pass Code</span>
          <span className="ticket-code-value">{ticket.ticketCode}</span>
        </div>

        <div className="ticket-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyCode}>
            Copy Code
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onRequestCancel(ticket)}
          >
            Cancel RSVP
          </button>
        </div>
      </div>
    </article>
  );
}
