import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import eventService from '../services/eventService';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/formatters';
import EventForm from '../components/EventForm';

/**
 * Organizer page for publishing a new college event.
 */
export default function CreateEventPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setApiError('');
    try {
      const data = await eventService.createEvent(payload);
      showToast(`Published "${data.event.title}"!`, 'success');
      navigate('/organizer/dashboard');
    } catch (err) {
      setApiError(extractApiError(err, 'Failed to create event. Please review your inputs.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-content">
      <div className="form-page-container">
        <Link to="/organizer/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <div className="card panel-card">
          <div style={{ marginBottom: 22 }}>
            <h1>Create New Event</h1>
            <p className="muted-text">
              Fill in the details below to publish your event for students across campus.
            </p>
          </div>

          <EventForm
            submitLabel="Publish Event"
            submitting={submitting}
            apiError={apiError}
            onSubmit={handleCreate}
            onCancel={() => navigate('/organizer/dashboard')}
          />
        </div>
      </div>
    </div>
  );
}
