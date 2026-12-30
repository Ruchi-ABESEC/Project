import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eventService from '../services/eventService';
import { extractApiError } from '../utils/formatters';
import EventCard from '../components/EventCard';
import EventFilters from '../components/EventFilters';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';

/**
 * Public event discovery home page featuring a hero banner, live title search,
 * category filter pills, upcoming-only toggle, and a responsive event card grid.
 */
export default function HomePage() {
  const { isAuthenticated, isOrganizer } = useAuth();

  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce live search input so we avoid firing an API request on every single keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.getEvents({
        search: debouncedSearch,
        category: selectedCategory,
        upcoming: upcomingOnly,
      });
      setEvents(data.events || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load college events.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCategory, upcomingOnly]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCategory('All');
    setUpcomingOnly(false);
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-eyebrow">
            <span aria-hidden="true">🎓</span>
            <span>Campus Events, Simplified</span>
          </div>
          <h1>Discover, RSVP &amp; Attend College Events Effortlessly</h1>
          <p>
            From hackathons and workshops to cultural fests and sports tournaments — reserve your
            seat in one click and get an instant digital entry pass.
          </p>
          <div className="hero-actions">
            <a href="#events-section" className="btn hero-btn-light btn-lg">
              Browse Events
            </a>
            {!isAuthenticated ? (
              <Link to="/register" className="btn hero-btn-outline btn-lg">
                Create Free Account
              </Link>
            ) : isOrganizer ? (
              <Link to="/organizer/events/new" className="btn hero-btn-outline btn-lg">
                + Host an Event
              </Link>
            ) : (
              <Link to="/my-tickets" className="btn hero-btn-outline btn-lg">
                View My Tickets
              </Link>
            )}
          </div>
        </div>
      </section>

      <section id="events-section" className="container page-content">
        <EventFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          upcomingOnly={upcomingOnly}
          onUpcomingToggle={setUpcomingOnly}
          onReset={handleResetFilters}
        />

        <AlertMessage type="error" message={error} onClose={() => setError('')} />

        {!loading && !error && (
          <div className="results-summary">
            <span>
              Showing <strong>{events.length}</strong>{' '}
              {events.length === 1 ? 'event' : 'events'}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
              {debouncedSearch.trim() ? ` matching "${debouncedSearch.trim()}"` : ''}
            </span>
          </div>
        )}

        {loading ? (
          <Loader message="Loading campus events..." />
        ) : events.length === 0 ? (
          <EmptyState
            icon="🔍"
            title="No events match your filters"
            description="Try clearing your search term, selecting another category, or disabling the upcoming-only filter."
            action={
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                Show All Events
              </button>
            }
          />
        ) : (
          <div className="events-grid">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
