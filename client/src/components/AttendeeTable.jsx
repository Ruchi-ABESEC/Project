import { formatTimestamp } from '../utils/formatters';
import EmptyState from './EmptyState';

/**
 * Displays the registered student attendees and their unique EH ticket codes for an event.
 */
export default function AttendeeTable({ attendees = [] }) {
  if (attendees.length === 0) {
    return (
      <EmptyState
        icon="🎟️"
        title="No attendees registered yet"
        description="Once students RSVP to this event, their names, emails, and pass codes will appear here."
      />
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Student Name</th>
            <th>Email</th>
            <th>Ticket Code</th>
            <th>Registered At</th>
          </tr>
        </thead>
        <tbody>
          {attendees.map((entry, idx) => (
            <tr key={entry.rsvpId}>
              <td className="muted-text">{idx + 1}</td>
              <td>
                <strong>{entry.student?.name || 'Removed User'}</strong>
              </td>
              <td className="muted-text">{entry.student?.email || '—'}</td>
              <td>
                <span className="mono badge badge-tech">{entry.ticketCode}</span>
              </td>
              <td className="muted-text">{formatTimestamp(entry.registeredAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
