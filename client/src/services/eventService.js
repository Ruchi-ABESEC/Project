import api from './api';

// Client API wrapper functions for event discovery and organizer CRUD operations.
const eventService = {
  async getEvents(params = {}) {
    const query = {};
    if (params.search && params.search.trim()) {
      query.search = params.search.trim();
    }
    if (params.category && params.category !== 'All') {
      query.category = params.category;
    }
    if (params.upcoming) {
      query.upcoming = 'true';
    }
    const { data } = await api.get('/events', { params: query });
    return data;
  },

  async getEventById(id) {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },

  async getOrganizerEvents() {
    const { data } = await api.get('/events/organizer/my-events');
    return data;
  },

  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data;
  },

  async updateEvent(id, payload) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data;
  },

  async deleteEvent(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
};

export default eventService;
