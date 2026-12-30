import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import rsvpService from '../services/rsvpService';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/formatters';
import TicketCard from '../components/TicketCard';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';

/**
 * Student "My Tickets" page listing every active RSVP pass and its unique EH-XXXXXX code.
 */
export default function MyTicketsPage() {
  const { showToast } = useToast();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ticketToCancel, setTicketToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await rsvpService.getMyTickets();
      setTickets(data.tickets || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load your tickets.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleConfirmCancel = async () => {
    if (!ticketToCancel) return;

    setCancelling(true);
    setError('');
    try {
      await rsvpService.cancelRsvp(ticketToCancel._id);
      setTickets((prev) => prev.filter((item) => item._id !== ticketToCancel._id));
      showToast(
        `Cancelled pass ${ticketToCancel.ticketCode}. Your seat has been restored.`,
        'info'
      );
      setTicketToCancel(null);
    } catch (err) {
      setError(extractApiError(err, 'Could not cancel this RSVP.'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="container page-content">
      <div className="page-header">
        <div>
          <h1>My Tickets</h1>
          <p>Show your unique EventHub entry pass code at the venue check-in desk.</p>
        </div>
        <Link to="/" className="btn btn-primary">
          Explore More Events
        </Link>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <Loader message="Loading your event passes..." />
      ) : tickets.length === 0 ? (
        <EmptyState
          icon="🎫"
          title="No tickets booked yet"
          description="Browse upcoming college events and click RSVP to generate your digital entry pass."
          action={
            <Link to="/" className="btn btn-primary">
              Discover Events
            </Link>
          }
        />
      ) : (
        <div className="tickets-grid">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket._id}
              ticket={ticket}
              onRequestCancel={setTicketToCancel}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(ticketToCancel)}
        title="Cancel this RSVP ticket?"
        message={
          ticketToCancel
            ? `Are you sure you want to cancel your pass (${ticketToCancel.ticketCode}) for "${ticketToCancel.event.title}"? The seat will be made available to other students.`
            : ''
        }
        confirmLabel="Cancel RSVP"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setTicketToCancel(null)}
      />
    </div>
  );
}
