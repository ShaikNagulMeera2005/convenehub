import { useEffect, useState } from 'react';
import { createEvent, fetchEventAnalytics, fetchMyEvents, deleteEvent, fetchPromoterDashboard, assignPromoterToEvent, fetchEventPromoters } from '../api/api.js';
import { Link } from 'react-router-dom';

const OrganizerDashboard = () => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('');
  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [promoterData, setPromoterData] = useState(null);
  const [promoterLoading, setPromoterLoading] = useState(false);
  const [selectedEventForPromoter, setSelectedEventForPromoter] = useState(null);
  const [promoterForm, setPromoterForm] = useState({
    promoterEmail: '',
    commissionRate: '0.1',
    eventId: ''
  });
  const [eventPromoters, setEventPromoters] = useState({});
  const [allPromoters, setAllPromoters] = useState([]);
  const [promoterDashboardLoading, setPromoterDashboardLoading] = useState(false);
  const [selectedEventFilter, setSelectedEventFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    venue: '',
    campus: '',
    capacity: '',
    ticketTiers: [
      { name: 'VIP', price: '', quantity: '' },
      { name: 'General', price: '', quantity: '' }
    ]
  });

  useEffect(() => {
    const stored = localStorage.getItem('convenehub_user');
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
      if (parsedUser.role !== 'organizer') {
        setError('You must be logged in as an organizer to access this dashboard.');
        setLoading(false);
        return;
      }
    } else {
      setError('Please login as an organizer.');
      setLoading(false);
    }
  }, []);

  const loadEventsAndAnalytics = async () => {
    if (!user) return;

    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('convenehub_token');
      if (!token) {
        setError('Authentication required. Please login again.');
        return;
      }

      const eventsResponse = await fetchMyEvents(token);
      const userEvents = eventsResponse.data;
      setEvents(userEvents);

        // Calculate analytics from all events
        let totalRevenue = 0;
        let totalAttendance = 0;
        let totalTickets = 0;

        for (const event of userEvents) {
          try {
            const analyticsResponse = await fetchEventAnalytics(event._id, token);
            const eventAnalytics = analyticsResponse.data;
            totalRevenue += eventAnalytics.totalRevenue;
            totalAttendance += eventAnalytics.attendance;
            totalTickets += eventAnalytics.totalTickets;
          } catch (error) {
            console.error(`Failed to load analytics for event ${event._id}:`, error);
          }
        }

        const averageAttendanceRate = totalTickets > 0 ? ((totalAttendance / totalTickets) * 100).toFixed(1) : 0;

        setAnalytics({
          totalEvents: userEvents.length,
          totalRevenue,
          totalAttendance,
          averageAttendanceRate: parseFloat(averageAttendanceRate)
        });

        // Load all promoters data
        if (userEvents.length > 0) {
          await loadAllPromoters();
        }
    } catch (error) {
      console.error('Failed to load events and analytics:', error);
      setError('Failed to load dashboard data. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadEventsAndAnalytics();
      // Load promoter data if user is also a promoter
      if (user.role === 'promoter') {
        loadPromoterData();
      }
    }
  }, [user]);

  const loadPromoterData = async () => {
    setPromoterLoading(true);
    try {
      const token = localStorage.getItem('convenehub_token');
      if (token) {
        const response = await fetchPromoterDashboard(token);
        setPromoterData(response.data.promoter);
      }
    } catch (error) {
      console.error('Failed to load promoter data:', error);
      setPromoterData(null);
    } finally {
      setPromoterLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const updateTier = (index, field, value) => {
    const tiers = [...form.ticketTiers];
    tiers[index] = { ...tiers[index], [field]: value };
    setForm({ ...form, ticketTiers: tiers });
  };

  const addTier = () => {
    setForm({
      ...form,
      ticketTiers: [...form.ticketTiers, { name: '', price: '', quantity: '' }]
    });
  };

  const removeTier = (index) => {
    const tiers = form.ticketTiers.filter((_, idx) => idx !== index);
    // Ensure at least VIP and General tiers exist
    if (tiers.length === 0) {
      setForm({
        ...form,
        ticketTiers: [
          { name: 'VIP', price: '', quantity: '' },
          { name: 'General', price: '', quantity: '' }
        ]
      });
    } else {
      setForm({ ...form, ticketTiers: tiers });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');

    if (!user) {
      setStatus('Please login first to create an event.');
      return;
    }

    try {
      const payload = {
        title: form.title,
        description: form.description,
        date: form.date,
        venue: form.venue,
        campus: form.campus,
        capacity: Number(form.capacity),
        ticketTiers: form.ticketTiers.map((tier) => ({
          name: tier.name,
          price: Number(tier.price),
          quantity: Number(tier.quantity)
        }))
      };

      await createEvent(payload, localStorage.getItem('convenehub_token'));
      setStatus('Event created successfully!');
      setForm({
        title: '',
        description: '',
        date: '',
        venue: '',
        campus: '',
        capacity: '',
        ticketTiers: [
          { name: 'VIP', price: '', quantity: '' },
          { name: 'General', price: '', quantity: '' }
        ]
      });
    } catch (error) {
      setStatus(error.response?.data?.message || 'Failed to create event.');
    }
  };

  const loadEventAnalytics = async (eventId) => {
    try {
      const token = localStorage.getItem('convenehub_token');
      if (token) {
        const response = await fetchEventAnalytics(eventId, token);
        // For now, just log the analytics - in a real app you'd show detailed view
        console.log('Event analytics:', response.data);
        alert(`Event Analytics:\nRevenue: ₹${response.data.totalRevenue}\nAttendance: ${response.data.attendance}/${response.data.totalTickets}\nRate: ${response.data.attendanceRate.toFixed(1)}%`);
      }
    } catch (error) {
      console.error('Failed to load event analytics:', error);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event? This cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('convenehub_token');
      if (!token) {
        setStatus('Please login to delete events.');
        return;
      }

      await deleteEvent(eventId, token);
      setEvents(events.filter((event) => event._id !== eventId));
      setStatus('Event deleted successfully.');
    } catch (error) {
      setStatus(error.response?.data?.message || 'Failed to delete event.');
    }
  };

  const handleAssignPromoter = async (e) => {
    e.preventDefault();
    setStatus('');

    if (!promoterForm.promoterEmail || !promoterForm.eventId) {
      setStatus('Please fill in all promoter fields.');
      return;
    }

    try {
      const token = localStorage.getItem('convenehub_token');
      const response = await assignPromoterToEvent({
        promoterEmail: promoterForm.promoterEmail,
        eventId: promoterForm.eventId,
        commissionRate: parseFloat(promoterForm.commissionRate)
      }, token);

      setStatus(response.data.message);
      setPromoterForm({ promoterEmail: '', commissionRate: '0.1', eventId: '' });
      
      // Reload promoters for this event
      if (promoterForm.eventId) {
        await loadEventPromoters(promoterForm.eventId);
      }
    } catch (error) {
      setStatus(error.response?.data?.message || 'Failed to assign promoter.');
    }
  };

  const loadEventPromoters = async (eventId) => {
    try {
      const token = localStorage.getItem('convenehub_token');
      const response = await fetchEventPromoters(eventId, token);
      setEventPromoters(prev => ({
        ...prev,
        [eventId]: response.data.promoters
      }));
    } catch (error) {
      console.error('Failed to load event promoters:', error);
    }
  };

  const loadAllPromoters = async () => {
    if (events.length === 0) return;
    
    setPromoterDashboardLoading(true);
    try {
      const token = localStorage.getItem('convenehub_token');
      const promoterMap = {};
      let allPromotersList = [];

      // Load promoters for all events
      for (const event of events) {
        try {
          const response = await fetchEventPromoters(event._id, token);
          promoterMap[event._id] = response.data.promoters;
          
          // Add event info to each promoter
          const promotersWithEvent = response.data.promoters.map(p => ({
            ...p,
            eventId: event._id,
            eventTitle: event.title,
            eventDate: event.date
          }));
          
          allPromotersList = [...allPromotersList, ...promotersWithEvent];
        } catch (error) {
          console.error(`Failed to load promoters for event ${event._id}:`, error);
        }
      }

      setEventPromoters(promoterMap);
      
      // Group by promoter and aggregate stats
      const promoterStats = {};
      allPromotersList.forEach(p => {
        if (!promoterStats[p.userId]) {
          promoterStats[p.userId] = {
            userId: p.userId,
            name: p.name,
            email: p.email,
            referralCode: p.referralCode,
            commissionRate: p.commissionRate,
            events: [],
            totalSales: 0,
            totalEarnings: 0
          };
        }
        promoterStats[p.userId].events.push({
          eventId: p.eventId,
          eventTitle: p.eventTitle,
          eventDate: p.eventDate
        });
        promoterStats[p.userId].totalSales += p.totalSales;
        promoterStats[p.userId].totalEarnings += p.totalEarnings;
      });

      setAllPromoters(Object.values(promoterStats));
    } catch (error) {
      console.error('Failed to load all promoters:', error);
    } finally {
      setPromoterDashboardLoading(false);
    }
  };

  if (error) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-8 text-center">
          <div className="text-4xl mb-4">🚫</div>
          <h1 className="text-2xl font-semibold text-rose-900">{error}</h1>
          <p className="text-rose-700 mt-3 mb-6">Only organizers can access this dashboard.</p>
          <Link to="/login" className="inline-block rounded-2xl bg-rose-600 px-6 py-2 text-white hover:bg-rose-700">
            Login as Organizer
          </Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-cyan-600 via-sky-600 to-teal-600 p-8 shadow-2xl shadow-cyan-500/20 text-white">
          <h1 className="text-3xl font-semibold">Organizer Dashboard</h1>
          <p className="mt-3 text-cyan-100">Loading your dashboard...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-cyan-600 via-sky-600 to-teal-600 p-8 shadow-2xl shadow-cyan-500/20 text-white">
        <h1 className="text-3xl font-semibold">Organizer Dashboard</h1>
        <p className="mt-3 text-cyan-100">Create events, monitor ticket sales, and view attendance analytics in one place.</p>
        {user ? (
          <p className="mt-4 rounded-2xl bg-cyan-700/80 px-4 py-3 text-cyan-100 shadow-md shadow-cyan-800/10">Signed in as {user.name} ({user.email})</p>
        ) : (
          <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">
            You need to <Link to="/login" className="font-semibold text-amber-950 underline">login</Link> before creating events.
          </p>
        )}
      </div>

      <div className="grid gap-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Create a new event</h2>
              <p className="mt-2 text-slate-600">Add event details and ticket tiers for your next campus experience.</p>
            </div>
            <button onClick={addTier} className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800">
              Add ticket tier
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Event title</span>
                <input name="title" value={form.title} onChange={handleChange} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Tech Fest 2026" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Date</span>
                <input name="date" type="date" value={form.date} onChange={handleChange} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" required />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Description</span>
              <textarea name="description" value={form.description} onChange={handleChange} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" rows="4" placeholder="Describe the event" />
            </label>

            <div className="grid gap-6 lg:grid-cols-3">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Venue</span>
                <input name="venue" value={form.venue} onChange={handleChange} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Main Auditorium" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Campus</span>
                <input name="campus" value={form.campus} onChange={handleChange} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="North Campus" />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Capacity</span>
                <input name="capacity" type="number" value={form.capacity} onChange={handleChange} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="500" required />
              </label>
            </div>

            <div className="space-y-4 rounded-3xl bg-slate-50 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Ticket tiers</h3>
              {form.ticketTiers.map((tier, index) => (
                <div key={index} className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr_auto]">
                  <input value={tier.name} onChange={(e) => updateTier(index, 'name', e.target.value)} placeholder="Tier name" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" required />
                  <input type="number" value={tier.price} onChange={(e) => updateTier(index, 'price', e.target.value)} placeholder="Price" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" required />
                  <input type="number" value={tier.quantity} onChange={(e) => updateTier(index, 'quantity', e.target.value)} placeholder="Quantity" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" required />
                  <button type="button" onClick={() => removeTier(index)} className="rounded-2xl bg-rose-500 px-4 py-3 text-white hover:bg-rose-600">
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" className="rounded-2xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-800">
                Publish Event
              </button>
              {status && <p className="text-sm text-slate-700">{status}</p>}
            </div>
          </form>
        </div>

      </div>

      {/* Attendance Analytics Section */}
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Attendance Analytics</h2>
            <p className="mt-2 text-slate-600">View performance metrics for your events.</p>
          </div>
          <Link
            to="/analytics"
            className="rounded-2xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-800 font-semibold"
          >
            📊 View Full Analytics
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl bg-slate-50 p-6 text-center">
            <div className="text-3xl font-bold text-slate-900">{analytics.totalEvents || 0}</div>
            <div className="text-sm text-slate-600">Total Events</div>
          </div>
          <div className="rounded-3xl bg-slate-50 p-6 text-center">
            <div className="text-3xl font-bold text-slate-900">₹{analytics.totalRevenue || 0}</div>
            <div className="text-sm text-slate-600">Total Revenue</div>
          </div>
          <div className="rounded-3xl bg-slate-50 p-6 text-center">
            <div className="text-3xl font-bold text-slate-900">{analytics.totalAttendance || 0}</div>
            <div className="text-sm text-slate-600">Total Attendance</div>
          </div>
          <div className="rounded-3xl bg-slate-50 p-6 text-center">
            <div className="text-3xl font-bold text-slate-900">{analytics.averageAttendanceRate || 0}%</div>
            <div className="text-sm text-slate-600">Avg Attendance Rate</div>
          </div>
        </div>

        {events.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold text-slate-900">Event Details</h3>
            <div className="mt-4 space-y-4">
              {events.map((event) => (
                <div key={event._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-slate-900">{event.title}</h4>
                      <p className="text-sm text-slate-600">{new Date(event.date).toLocaleDateString()} • {event.venue}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          loadEventAnalytics(event._id);
                          loadEventPromoters(event._id);
                        }}
                        className="rounded-2xl bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event._id)}
                        className="rounded-2xl bg-rose-500 px-4 py-2 text-sm text-white hover:bg-rose-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                          <div className="mt-4 pt-4 border-t border-slate-200">
                            <h5 className="text-sm font-semibold text-slate-700 mb-2">Assigned Promoters</h5>
                            <div className="space-y-2">
                              {(eventPromoters[event._id] || []).map((promoter) => (
                                <div key={promoter._id} className="rounded-2xl bg-white border border-emerald-200 p-3">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <p className="font-semibold text-emerald-900">{promoter.name}</p>
                                      <p className="text-xs text-emerald-700">{promoter.email}</p>
                                      <p className="text-xs text-emerald-600 mt-1">Code: <span className="font-mono">{promoter.referralCode}</span></p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-xs text-slate-600">Commission: {(promoter.commissionRate * 100).toFixed(1)}%</p>
                                      <p className="text-xs text-slate-600">Sales: {promoter.totalSales}</p>
                                      <p className="text-xs text-slate-600">Revenue: ₹{promoter.totalEarnings.toFixed(2)}</p>
                                    </div>
                                  </div>
                                  <div className="mt-3 pt-3 border-t border-emerald-100">
                                    <p className="text-xs text-emerald-700 font-medium mb-1">Referral Link:</p>
                                    <div className="flex items-center gap-2">
                                      <p className="text-xs text-emerald-900 font-mono break-all flex-1">
                                        {`${window.location.origin}/events/${event._id}?ref=${promoter.referralCode}`}
                                      </p>
                                      <Link
                                        to={`/events/${event._id}?ref=${promoter.referralCode}`}
                                        className="text-xs text-emerald-600 hover:text-emerald-700 mt-2 inline-block font-semibold"
                                      >
                                        Copy Referral Link →
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Promoter Assignment Section */}
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">🎯 Assign Promoter to Event</h2>
        <p className="mt-2 text-slate-600">Add promoters to your events to boost ticket sales through referrals.</p>

        <form onSubmit={handleAssignPromoter} className="mt-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select Event</label>
              <select
                value={promoterForm.eventId}
                onChange={(e) => setPromoterForm({ ...promoterForm, eventId: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                required
              >
                <option value="">Choose an event...</option>
                {events.map((event) => (
                  <option key={event._id} value={event._id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Promoter Email</label>
              <input
                type="email"
                value={promoterForm.promoterEmail}
                onChange={(e) => setPromoterForm({ ...promoterForm, promoterEmail: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                placeholder="promoter@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Commission Rate</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={promoterForm.commissionRate}
                onChange={(e) => setPromoterForm({ ...promoterForm, commissionRate: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                placeholder="0.1 (10%)"
                required
              />
              <p className="text-xs text-slate-500 mt-1">Enter as decimal (0.1 = 10%)</p>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-2xl bg-emerald-600 px-6 py-3 text-white font-semibold hover:bg-emerald-700"
          >
            Assign Promoter
          </button>
        </form>
      </div>

      {/* Promoters Dashboard Section - For Organizers */}
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">📊 Promoters Dashboard</h2>
            <p className="mt-2 text-slate-600">Monitor all promoters and their performance across your events.</p>
          </div>
          <button
            onClick={loadAllPromoters}
            disabled={promoterDashboardLoading}
            className="rounded-2xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-400"
          >
            {promoterDashboardLoading ? 'Loading...' : 'Refresh Data'}
          </button>
        </div>

        {promoterDashboardLoading ? (
          <div className="py-12 text-center">
            <p className="text-slate-600">Loading promoter data...</p>
          </div>
        ) : allPromoters.length === 0 ? (
          <div className="py-12 text-center rounded-3xl bg-slate-50">
            <p className="text-slate-600">No promoters assigned yet. Use the form above to assign promoters to your events.</p>
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-4 mb-8">
              <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 p-6 text-center">
                <div className="text-3xl font-bold text-emerald-900">{allPromoters.length}</div>
                <div className="text-sm text-emerald-700 mt-1">Total Promoters</div>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-6 text-center">
                <div className="text-3xl font-bold text-blue-900">{allPromoters.reduce((sum, p) => sum + p.totalSales, 0)}</div>
                <div className="text-sm text-blue-700 mt-1">Total Tickets Sold</div>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 p-6 text-center">
                <div className="text-3xl font-bold text-purple-900">₹{allPromoters.reduce((sum, p) => sum + p.totalEarnings, 0).toFixed(2)}</div>
                <div className="text-sm text-purple-700 mt-1">Total Commission Paid</div>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 p-6 text-center">
                <div className="text-3xl font-bold text-amber-900">{allPromoters.reduce((sum, p) => sum + p.events.length, 0)}</div>
                <div className="text-sm text-amber-700 mt-1">Event Assignments</div>
              </div>
            </div>

            {/* Promoters List */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900">All Promoters</h3>
              
              {allPromoters.map((promoter) => (
                <div key={promoter.userId} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-slate-900">{promoter.name}</h4>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                          {promoter.events.length} event{promoter.events.length > 1 ? 's' : ''}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">{promoter.email}</p>
                      <p className="text-sm font-mono text-emerald-700">
                        Referral Code: <span className="font-semibold">{promoter.referralCode}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="mb-2">
                        <p className="text-2xl font-bold text-slate-900">₹{promoter.totalEarnings.toFixed(2)}</p>
                        <p className="text-xs text-slate-600">Total Earnings</p>
                      </div>
                      <div className="mb-2">
                        <p className="text-lg font-semibold text-slate-800">{promoter.totalSales}</p>
                        <p className="text-xs text-slate-600">Tickets Sold</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{(promoter.commissionRate * 100).toFixed(1)}%</p>
                        <p className="text-xs text-slate-600">Commission</p>
                      </div>
                    </div>
                  </div>

                  {/* Events this promoter is assigned to */}
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <h5 className="text-sm font-semibold text-slate-700 mb-3">Assigned Events</h5>
                    <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                      {promoter.events.map((event, idx) => (
                        <div key={idx} className="rounded-2xl bg-white border border-slate-200 p-3">
                          <p className="font-semibold text-slate-900 text-sm line-clamp-1">{event.eventTitle}</p>
                          <p className="text-xs text-slate-600 mt-1">
                            📅 {new Date(event.eventDate).toLocaleDateString()}
                          </p>
                          <Link
                            to={`/events/${event.eventId}?ref=${promoter.referralCode}`}
                            className="text-xs text-emerald-600 hover:text-emerald-700 mt-2 inline-block font-semibold"
                          >
                            Copy Referral Link →
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>


    </section>
  );
};

export default OrganizerDashboard;
