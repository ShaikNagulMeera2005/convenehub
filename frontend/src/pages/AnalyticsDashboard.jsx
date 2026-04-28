import { useEffect, useState } from 'react';
import { fetchEventAnalytics, fetchMyEvents, fetchEventPromoters } from '../api/api.js';
import { Link } from 'react-router-dom';

const AnalyticsDashboard = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [promoterStats, setPromoterStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTimeframe, setSelectedTimeframe] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState('all');

  useEffect(() => {
    const stored = localStorage.getItem('convenehub_user');
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
      if (parsedUser.role !== 'organizer') {
        setError('You must be logged in as an organizer to access analytics.');
        setLoading(false);
        return;
      }
    } else {
      setError('Please login as an organizer to view analytics.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user, selectedTimeframe, selectedEvent]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('convenehub_token');
      if (!token) return;

      const eventsResponse = await fetchMyEvents(token);
      const userEvents = eventsResponse.data;

      // Filter events by timeframe
      let filteredEvents = userEvents;
      if (selectedTimeframe !== 'all') {
        const now = new Date();
        const filterDate = new Date();

        switch (selectedTimeframe) {
          case 'last30days':
            filterDate.setDate(now.getDate() - 30);
            break;
          case 'last90days':
            filterDate.setDate(now.getDate() - 90);
            break;
          case 'thisyear':
            filterDate.setFullYear(now.getFullYear(), 0, 1);
            break;
        }

        filteredEvents = userEvents.filter(event =>
          new Date(event.date) >= filterDate
        );
      }

      // Filter by selected event
      if (selectedEvent !== 'all') {
        filteredEvents = filteredEvents.filter(event => event._id === selectedEvent);
      }

      setEvents(filteredEvents);

      // Calculate comprehensive analytics
      let totalRevenue = 0;
      let totalTicketsSold = 0;
      let totalAttendance = 0;
      let totalCapacity = 0;
      let ticketTypeBreakdown = {};
      let eventPerformance = [];
      let promoterPerformance = {};

      for (const event of filteredEvents) {
        try {
          const analyticsResponse = await fetchEventAnalytics(event._id, token);
          const eventAnalytics = analyticsResponse.data;

          totalRevenue += eventAnalytics.totalRevenue;
          totalTicketsSold += eventAnalytics.totalTickets;
          totalAttendance += eventAnalytics.attendance;
          totalCapacity += event.capacity || 0;

          // Event performance
          eventPerformance.push({
            eventId: event._id,
            title: event.title,
            date: event.date,
            revenue: eventAnalytics.totalRevenue,
            ticketsSold: eventAnalytics.totalTickets,
            attendance: eventAnalytics.attendance,
            attendanceRate: eventAnalytics.attendanceRate,
            capacity: event.capacity || 0
          });

          // Ticket type breakdown
          event.ticketTiers?.forEach(tier => {
            if (!ticketTypeBreakdown[tier.name]) {
              ticketTypeBreakdown[tier.name] = {
                name: tier.name,
                totalSold: 0,
                revenue: 0,
                price: tier.price
              };
            }
          });

          // Promoter performance for this event
          if (eventAnalytics.promoterPerformance) {
            eventAnalytics.promoterPerformance.forEach(promoter => {
              if (!promoterPerformance[promoter.promoterId]) {
                promoterPerformance[promoter.promoterId] = {
                  promoterId: promoter.promoterId,
                  name: promoter.name,
                  email: promoter.email,
                  referralCode: promoter.referralCode,
                  totalTickets: 0,
                  totalRevenue: 0,
                  events: []
                };
              }
              promoterPerformance[promoter.promoterId].totalTickets += promoter.ticketsSold;
              promoterPerformance[promoter.promoterId].totalRevenue += promoter.revenue;
              promoterPerformance[promoter.promoterId].events.push({
                eventId: event._id,
                eventTitle: event.title,
                ticketsSold: promoter.ticketsSold,
                revenue: promoter.revenue
              });
            });
          }

        } catch (error) {
          console.error(`Failed to load analytics for event ${event._id}:`, error);
        }
      }

      const overallAttendanceRate = totalTicketsSold > 0 ? ((totalAttendance / totalTicketsSold) * 100).toFixed(1) : 0;
      const capacityUtilization = totalCapacity > 0 ? ((totalTicketsSold / totalCapacity) * 100).toFixed(1) : 0;

      setAnalytics({
        totalEvents: filteredEvents.length,
        totalRevenue,
        totalTicketsSold,
        totalAttendance,
        overallAttendanceRate: parseFloat(overallAttendanceRate),
        capacityUtilization: parseFloat(capacityUtilization),
        ticketTypeBreakdown,
        eventPerformance: eventPerformance.sort((a, b) => b.revenue - a.revenue)
      });

      setPromoterStats(Object.values(promoterPerformance).sort((a, b) => b.totalRevenue - a.totalRevenue));

    } catch (error) {
      console.error('Failed to load analytics:', error);
      setError('Failed to load analytics data. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-8 text-center">
          <div className="text-4xl mb-4">📊</div>
          <h1 className="text-2xl font-semibold text-rose-900">{error}</h1>
          <p className="text-rose-700 mt-3 mb-6">Analytics are only available to organizers.</p>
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
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-semibold">Analytics Dashboard</h1>
          <p className="mt-3 text-slate-600">Loading your analytics data...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-pink-50 via-rose-50 to-white p-8 border border-pink-200 shadow-lg shadow-pink-200/30">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-rose-900">📊 Analytics Dashboard</h1>
            <p className="mt-3 text-rose-700">Comprehensive insights into your event performance and promoter success.</p>
          </div>
          <div className="flex gap-3">
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-900"
            >
              <option value="all">All Time</option>
              <option value="last30days">Last 30 Days</option>
              <option value="last90days">Last 90 Days</option>
              <option value="thisyear">This Year</option>
            </select>
            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            >
              <option value="all">All Events</option>
              {events.map(event => (
                <option key={event._id} value={event._id}>{event.title}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-6">
          <div className="flex items-center gap-3">
            <div className="text-3xl">📈</div>
            <div>
              <p className="text-sm font-medium text-blue-700">Total Revenue</p>
              <p className="text-2xl font-bold text-blue-900">₹{analytics.totalRevenue?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-green-50 to-green-100 border border-green-200 p-6">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎫</div>
            <div>
              <p className="text-sm font-medium text-green-700">Tickets Sold</p>
              <p className="text-2xl font-bold text-green-900">{analytics.totalTicketsSold || 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 p-6">
          <div className="flex items-center gap-3">
            <div className="text-3xl">👥</div>
            <div>
              <p className="text-sm font-medium text-purple-700">Attendance Rate</p>
              <p className="text-2xl font-bold text-purple-900">{analytics.overallAttendanceRate || 0}%</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 p-6">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🏟️</div>
            <div>
              <p className="text-sm font-medium text-orange-700">Capacity Used</p>
              <p className="text-2xl font-bold text-orange-900">{analytics.capacityUtilization || 0}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Event Performance */}
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">📊 Event Performance</h2>
        <p className="mt-2 text-slate-600">Detailed breakdown of your events' success metrics.</p>

        <div className="mt-6 space-y-4">
          {analytics.eventPerformance?.map((event) => (
            <div key={event.eventId} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{event.title}</h3>
                  <p className="text-sm text-slate-600">{new Date(event.date).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-900">₹{event.revenue.toLocaleString()}</p>
                  <p className="text-sm text-slate-600">Revenue</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <div className="text-center">
                  <p className="text-lg font-semibold text-slate-900">{event.ticketsSold}</p>
                  <p className="text-xs text-slate-600">Tickets Sold</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold text-slate-900">{event.attendance}</p>
                  <p className="text-xs text-slate-600">Checked In</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold text-slate-900">{event.attendanceRate.toFixed(1)}%</p>
                  <p className="text-xs text-slate-600">Attendance Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold text-slate-900">{event.capacity > 0 ? ((event.ticketsSold / event.capacity) * 100).toFixed(1) : 0}%</p>
                  <p className="text-xs text-slate-600">Capacity Used</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promoter Performance */}
      {promoterStats.length > 0 && (
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">🎯 Promoter Performance</h2>
          <p className="mt-2 text-slate-600">Track how your promoters are driving ticket sales and revenue.</p>

          <div className="mt-6 space-y-4">
            {promoterStats.map((promoter) => (
              <div key={promoter.promoterId} className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-emerald-900">{promoter.name}</h3>
                    <p className="text-sm text-emerald-700">{promoter.email}</p>
                    <p className="text-xs text-emerald-600 mt-1">Code: <span className="font-mono">{promoter.referralCode}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-900">₹{promoter.totalRevenue.toLocaleString()}</p>
                    <p className="text-sm text-emerald-700">Total Earnings</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center">
                    <p className="text-lg font-semibold text-emerald-900">{promoter.totalTickets}</p>
                    <p className="text-xs text-emerald-700">Tickets Sold</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-emerald-900">{promoter.events.length}</p>
                    <p className="text-xs text-emerald-700">Events Promoted</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-emerald-900">₹{(promoter.totalRevenue / promoter.totalTickets).toFixed(0)}</p>
                    <p className="text-xs text-emerald-700">Avg Ticket Value</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-emerald-200">
                  <h4 className="text-sm font-semibold text-emerald-800 mb-2">Referral Links</h4>
                  <div className="space-y-2">
                    {promoter.events.map((event, index) => (
                      <div key={index} className="flex justify-between items-center text-xs">
                        <span className="text-emerald-700">{event.eventTitle}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-900 font-medium">
                            {event.ticketsSold} tickets • ₹{event.revenue.toLocaleString()}
                          </span>
                          <button
                            onClick={() => navigator.clipboard.writeText(`${window.location.origin}/events/${event.eventId}?ref=${promoter.referralCode}`)}
                            className="text-emerald-600 hover:text-emerald-700 font-medium"
                            title="Copy referral link"
                          >
                            📋
                          </button>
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

      {/* Summary Insights */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-8">
        <h2 className="text-2xl font-semibold text-slate-900">💡 Key Insights</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-4">
            <h3 className="font-semibold text-slate-900">Revenue Performance</h3>
            <p className="text-sm text-slate-600 mt-1">
              {analytics.totalRevenue > 0
                ? `Your events have generated ₹${analytics.totalRevenue.toLocaleString()} in total revenue across ${analytics.totalEvents} events.`
                : 'No revenue data available yet. Create and sell tickets to see revenue insights.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4">
            <h3 className="font-semibold text-slate-900">Attendance Trends</h3>
            <p className="text-sm text-slate-600 mt-1">
              {analytics.overallAttendanceRate > 0
                ? `Average attendance rate of ${analytics.overallAttendanceRate}% indicates ${analytics.overallAttendanceRate >= 70 ? 'strong' : analytics.overallAttendanceRate >= 50 ? 'moderate' : 'room for improvement'} event engagement.`
                : 'No attendance data available yet. Start checking in attendees to track attendance rates.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4">
            <h3 className="font-semibold text-slate-900">Promoter Impact</h3>
            <p className="text-sm text-slate-600 mt-1">
              {promoterStats.length > 0
                ? `${promoterStats.length} promoter${promoterStats.length > 1 ? 's' : ''} have driven ${promoterStats.reduce((sum, p) => sum + p.totalTickets, 0)} ticket sales through referrals.`
                : 'No promoter data available. Assign promoters to events to track their performance.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4">
            <h3 className="font-semibold text-slate-900">Capacity Utilization</h3>
            <p className="text-sm text-slate-600 mt-1">
              {analytics.capacityUtilization > 0
                ? `Events are ${analytics.capacityUtilization >= 80 ? 'well' : analytics.capacityUtilization >= 60 ? 'moderately' : 'under'} utilized at ${analytics.capacityUtilization}% capacity.`
                : 'No capacity data available. Set venue capacities to track utilization rates.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnalyticsDashboard;