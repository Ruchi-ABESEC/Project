import api from './api';

// Client API wrapper functions for student RSVPs, ticket retrieval, and organizer attendee lists.
const rsvpService = {
  async createRsvp(eventId) {
    const { data } = await api.post('/rsvps', { eventId });
    return data;
  },

  async getMyTickets() {
    const { data } = await api.get('/rsvps/my-tickets');
    return data;
  },

  async cancelRsvp(rsvpId) {
    const { data } = await api.delete(`/rsvps/${rsvpId}`);
    return data;
  },

  async getEventAttendees(eventId) {
    const { data } = await api.get(`/rsvps/event/${eventId}/attendees`);
    return data;
  },
};

export default rsvpService;
