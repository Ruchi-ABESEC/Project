import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import eventService from '../services/eventService';
import rsvpService from '../services/rsvpService';
import { useToast } from '../context/ToastContext';
import { getCategoryMeta } from '../utils/categories';
import { extractApiError, formatEventDate, getSeatStatus } from '../utils/formatters';
import StatsCard from '../components/StatsCard';
import AttendeeTable from '../components/AttendeeTable';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';

/**
 * Organizer control center showing KPI metrics (total events, total RSVPs, upcoming count,
 * capacity utilization), full event CRUD actions, and live per-event attendee lists.
 */
export default function OrganizerDashboardPage() {
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalRsvps: 0,
    totalCapacity: 0,
    upcomingEvents: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State for deleting an event.
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // State for inspecting an event's registered attendee list.
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [attendeePayload, setAttendeePayload] = useState(null);
  const [attendeesLoading, setAttendeesLoading] = useState(false);
  const [attendeesError, setAttendeesError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.getOrganizerEvents();
      setEvents(data.events || []);
      setStats(
        data.stats || { totalEvents: 0, totalRsvps: 0, totalCapacity: 0, upcomingEvents: 0 }
      );
    } catch (err) {
      setError(extractApiError(err, 'Failed to load organizer dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleAttendees = async (eventId) => {
    if (selectedEventId === eventId) {
      setSelectedEventId(null);
      setAttendeePayload(null);
      setAttendeesError('');
      return;
    }

    setSelectedEventId(eventId);
    setAttendeePayload(null);
    setAttendeesError('');
    setAttendeesLoading(true);
    try {
      const data = await rsvpService.getEventAttendees(eventId);
      setAttendeePayload(data);
    } catch (err) {
      setAttendeesError(extractApiError(err, 'Could not load attendees for this event.'));
    } finally {
      setAttendeesLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;

    setDeleting(true);
    setError('');
    try {
      await eventService.deleteEvent(eventToDelete._id);
      showToast(`Deleted "${eventToDelete.title}".`, 'success');
      if (selectedEventId === eventToDelete._id) {
        setSelectedEventId(null);
        setAttendeePayload(null);
      }
      setEventToDelete(null);
      // Reload dashboard so server-computed KPI stats stay perfectly accurate.
      await loadDashboard();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete event.'));
    } finally {
      setDeleting(false);
    }
  };

  const fillRate =
    stats.totalCapacity > 0
      ? Math.round((stats.totalRsvps / stats.totalCapacity) * 100)
      : 0;

  return (
    <div className="container page-content">
      <div className="page-header">
        <div>
          <h1>Organizer Dashboard</h1>
          <p>Manage your campus events, track RSVPs, and view attendee lists.</p>
        </div>
        <Link to="/organizer/events/new" className="btn btn-primary">
          + Create Event
        </Link>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <Loader message="Loading your dashboard..." />
      ) : (
        <>
          <section className="stats-grid" aria-label="Dashboard statistics">
            <StatsCard
              icon="📅"
              label="Total Events"
              value={stats.totalEvents}
              subtext={`${stats.upcomingEvents} upcoming`}
              iconBg="#eef2ff"
            />
            <StatsCard
              icon="🎟️"
              label="Total RSVPs"
              value={stats.totalRsvps}
              subtext={`of ${stats.totalCapacity} total seats`}
              iconBg="#ecfdf5"
            />
            <StatsCard
              icon="📈"
              label="Fill Rate"
              value={`${fillRate}%`}
              subtext="Seat utilization"
              iconBg="#fffbeb"
            />
            <StatsCard
              icon="💺"
              label="Seats Remaining"
              value={Math.max(0, stats.totalCapacity - stats.totalRsvps)}
              subtext="Across all events"
              iconBg="#f5f3ff"
            />
          </section>

          <section className="card panel-card" style={{ marginBottom: 24 }}>
            <div className="panel-header">
              <h2>Your Events ({events.length})</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={loadDashboard}>
                ↻ Refresh
              </button>
            </div>

            {events.length === 0 ? (
              <EmptyState
                icon="✨"
                title="You haven't created any events yet"
                description="Publish your first college event so students can discover it and RSVP."
                action={
                  <Link to="/organizer/events/new" className="btn btn-primary">
                    Create Your First Event
                  </Link>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date &amp; Venue</th>
                      <th>Seats</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => {
                      const categoryMeta = getCategoryMeta(event.category);
                      const seatStatus = getSeatStatus(event.seatCapacity, event.rsvpCount);
                      const isSelected = selectedEventId === event._id;

                      return (
                        <tr key={event._id}>
                          <td>
                            <Link
                              to={`/events/${event._id}`}
                              style={{ fontWeight: 700, color: 'var(--color-text)' }}
                            >
                              {event.title}
                            </Link>
                            <div className="muted-text" style={{ fontSize: '0.8rem' }}>
                              {event.time}
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${categoryMeta.badgeClass}`}>
                              {event.category}
                            </span>
                          </td>
                          <td>
                            <div>{formatEventDate(event.date)}</div>
                            <div className="muted-text" style={{ fontSize: '0.8rem' }}>
                              {event.venue}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>
                              {event.rsvpCount} / {event.seatCapacity}
                            </div>
                            <div className="muted-text" style={{ fontSize: '0.78rem' }}>
                              {seatStatus.remainingSeats} left
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className={`btn btn-sm ${
                                  isSelected ? 'btn-primary' : 'btn-secondary'
                                }`}
                                onClick={() => handleToggleAttendees(event._id)}
                              >
                                {isSelected ? 'Hide Attendees' : 'Attendees'}
                              </button>
                              <Link
                                to={`/organizer/events/${event._id}/edit`}
                                className="btn btn-secondary btn-sm"
                              >
                                Edit
                              </Link>
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => setEventToDelete(event)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {selectedEventId && (
            <section className="card panel-card" aria-label="Selected event attendees">
              <div className="panel-header">
                <div>
                  <h2>
                    Attendees — {attendeePayload?.event?.title || 'Loading event...'}
                  </h2>
                  {attendeePayload?.event && (
                    <p className="muted-text" style={{ fontSize: '0.88rem' }}>
                      {attendeePayload.count} registered ·{' '}
                      {attendeePayload.event.remainingSeats} seat(s) left
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setSelectedEventId(null);
                    setAttendeePayload(null);
                  }}
                >
                  Close ✕
                </button>
              </div>

              <AlertMessage type="error" message={attendeesError} />

              {attendeesLoading ? (
                <Loader inline message="Loading attendee list..." />
              ) : (
                <AttendeeTable attendees={attendeePayload?.attendees || []} />
              )}
            </section>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(eventToDelete)}
        title="Delete this event?"
        message={
          eventToDelete
            ? `Deleting "${eventToDelete.title}" will permanently remove the event and all ${eventToDelete.rsvpCount} associated student RSVP(s).`
            : ''
        }
        confirmLabel="Delete Event"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  );
}
