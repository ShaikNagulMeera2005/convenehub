import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchEvents, deleteEvent } from '../api/api.js';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('convenehub_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }

    const loadEvents = async () => {
      try {
        const response = await fetchEvents();
        setEvents(response.data);
      } catch (err) {
        setError('Unable to load events.');
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Delete this event forever?')) return;

    const token = localStorage.getItem('convenehub_token');
    if (!token) {
      setStatus('You must be logged in as the event organizer to delete events.');
      return;
    }

    try {
      await deleteEvent(eventId, token);
      setEvents(events.filter((event) => event._id !== eventId));
      setStatus('Event deleted successfully.');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Failed to delete event.');
    }
  };

  if (loading) return <p className="text-slate-700">Loading events...</p>;
  if (error) return <p className="text-rose-600">{error}</p>;
  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-orange-100 via-orange-50 to-white p-8 border border-orange-200 shadow-lg shadow-orange-200/30">
        <h1 className="text-3xl font-semibold text-orange-900">Discover Events</h1>
        <p className="mt-3 text-slate-700">Find amazing events, book tickets instantly, and get your QR codes for easy check-in.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {events.length ? (
          events.map((event) => {
            const isOwner = user && (event.organizerId?._id === user._id || event.organizerId === user._id);
            return (
              <article key={event._id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900">{event.title}</h2>
                    <p className="mt-2 text-slate-600 line-clamp-2">{event.description}</p>
                  </div>
                  {event.ticketTiers?.length > 0 && (
                    <div className="text-right">
                      <p className="text-sm text-slate-500">From</p>
                      <p className="text-lg font-semibold text-slate-900">
                        ₹{Math.min(...event.ticketTiers.map(t => t.price))}
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="text-sm text-slate-500 mb-4">
                  <p>📅 {new Date(event.date).toLocaleDateString('en-IN', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</p>
                  <p>📍 {event.venue}</p>
                  {event.campus && <p>🏫 {event.campus}</p>}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link 
                    to={`/events/${event._id}`} 
                    className="flex-1 text-center rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-800 transition-colors"
                  >
                    View & Book Tickets
                  </Link>
                  {isOwner && (
                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      className="flex-1 text-center rounded-2xl bg-rose-500 px-5 py-3 text-white hover:bg-rose-600 transition-colors"
                    >
                      Delete Event
                    </button>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <div className="lg:col-span-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center">
              <div className="text-6xl mb-4">🎪</div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No events available</h3>
              <p className="text-slate-600 mb-6">Check back soon for upcoming events!</p>
              <Link 
                to="/" 
                className="inline-block rounded-2xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-800"
              >
                Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Events;
