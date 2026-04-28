import { useEffect, useState } from 'react';
import { fetchMyTickets, checkInTicket } from '../api/api.js';

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadTickets = async () => {
      setLoading(true);
      const token = localStorage.getItem('convenehub_token');
      if (!token) {
        setStatus('Please login to view your tickets.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetchMyTickets(token);
        setTickets(response.data);
      } catch (error) {
        setStatus('Unable to load your tickets.');
      } finally {
        setLoading(false);
      }
    };

    loadTickets();
  }, []);

  useEffect(() => {
    const filtered = tickets.filter((ticket) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        ticket.eventId?.title?.toLowerCase().includes(searchLower) ||
        ticket.ticketNumber?.toLowerCase().includes(searchLower) ||
        ticket.type?.toLowerCase().includes(searchLower) ||
        new Date(ticket.createdAt).toLocaleDateString().toLowerCase().includes(searchLower)
      );
    });
    setFilteredTickets(filtered);
  }, [tickets, searchTerm]);

  const handleCheckIn = async (ticketId) => {
    const token = localStorage.getItem('convenehub_token');
    if (!token) {
      setStatus('Please login to check in.');
      return;
    }

    try {
      await checkInTicket(ticketId, token);
      setTickets((current) => current.map((ticket) => ticket._id === ticketId ? { ...ticket, checkedIn: true } : ticket));
      setStatus('Check-in completed successfully.');
    } catch (error) {
      setStatus(error.response?.data?.message || 'Check-in failed.');
    }
  };

  if (loading) return <p className="text-slate-700">Loading your tickets...</p>;

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-emerald-100 via-emerald-50 to-white p-8 border border-emerald-200 shadow-lg shadow-emerald-200/30">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-emerald-900">My Tickets</h1>
          <p className="mt-3 text-slate-700">View your purchased tickets, QR codes, and check-in status.</p>
        </div>
        
        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700">Search Tickets</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by event name, ticket number, or type..."
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
          />
        </div>
      </div>

      {status && <div className="rounded-3xl bg-slate-50 p-5 text-slate-700">{status}</div>}

      {filteredTickets.length ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {filteredTickets.map((ticket) => (
            <article key={ticket._id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">{ticket.eventId?.title || 'Event ticket'}</h2>
                  {ticket.ticketNumber && <p className="mt-2 text-slate-600">Ticket No: {ticket.ticketNumber}</p>}
                  <p className="mt-2 text-slate-600">Tier: {ticket.type}</p>                  <p className="text-slate-600">Event Date: {ticket.eventId?.date ? new Date(ticket.eventId.date).toLocaleDateString() : 'N/A'}</p>                  <p className="text-slate-600">Price: ₹{ticket.price}</p>
                  <p className="text-slate-600">Checked in: {ticket.checkedIn ? 'Yes' : 'No'}</p>
                </div>
                <div className="rounded-3xl bg-slate-100 px-4 py-2 text-sm text-slate-800">
                  <p>{new Date(ticket.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {ticket.qrCode && (
                <div className="mt-6 rounded-3xl bg-slate-50 p-4 text-center">
                  <img src={ticket.qrCode} alt="Ticket QR code" className="mx-auto h-48 w-48 object-contain" />
                </div>
              )}

              <button
                type="button"
                onClick={() => handleCheckIn(ticket._id)}
                disabled={ticket.checkedIn}
                className={`mt-6 w-full rounded-2xl px-4 py-3 text-white ${ticket.checkedIn ? 'bg-slate-400' : 'bg-slate-900 hover:bg-slate-800'}`}
              >
                {ticket.checkedIn ? 'Already checked in' : 'Mark as checked in'}
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-slate-600">
          {tickets.length === 0 ? 'You have no purchased tickets yet.' : 'No tickets match your search criteria.'}
        </div>
      )}
    </section>
  );
};

export default MyTickets;
