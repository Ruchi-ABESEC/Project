import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import eventService from '../services/eventService';
import { extractApiError } from '../utils/formatters';
import EventForm from '../components/EventForm';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';

/**
 * Organizer page for editing an existing event they own.
 * Enforces `minCapacity = event.rsvpCount` so organizers cannot shrink seats below booked RSVPs.
 */
export default function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadEvent = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await eventService.getEventById(id);
        const fetched = data.event;
        if (user && fetched.organizer?._id && fetched.organizer._id !== user._id) {
          if (isMounted) setLoadError('You are not authorized to edit this event.');
        } else if (isMounted) {
          setEvent(fetched);
        }
      } catch (err) {
        if (isMounted) setLoadError(extractApiError(err, 'Failed to load event for editing.'));
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadEvent();
    return () => {
      isMounted = false;
    };
  }, [id, user]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setApiError('');
    try {
      const data = await eventService.updateEvent(id, payload);
      showToast(`Updated "${data.event.title}"!`, 'success');
      navigate('/organizer/dashboard');
    } catch (err) {
      setApiError(extractApiError(err, 'Failed to save event changes.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-content">
        <Loader message="Loading event details..." />
      </div>
    );
  }

  return (
    <div className="container page-content">
      <div className="form-page-container">
        <Link to="/organizer/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        {loadError || !event ? (
          <AlertMessage type="error" message={loadError || 'Event not found.'} />
        ) : (
          <div className="card panel-card">
            <div style={{ marginBottom: 22 }}>
              <h1>Edit Event</h1>
              <p className="muted-text">
                Update schedule, venue, description, or seat capacity for{' '}
                <strong>{event.title}</strong>.
              </p>
            </div>

            <EventForm
              initialValues={event}
              minCapacity={Math.max(1, event.rsvpCount || 0)}
              submitLabel="Save Changes"
              submitting={submitting}
              apiError={apiError}
              onSubmit={handleUpdate}
              onCancel={() => navigate('/organizer/dashboard')}
            />
          </div>
        )}
      </div>
    </div>
  );
}
