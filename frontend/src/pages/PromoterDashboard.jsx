import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchEvents, assignPromoterToEvent, fetchPromoterAssignments } from '../api/api.js';

const PromoterDashboard = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [promoterData, setPromoterData] = useState(null);
  const [form, setForm] = useState({ eventId: '', commissionRate: '' });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [referralLinks, setReferralLinks] = useState([]);
  const [selectedEventForLink, setSelectedEventForLink] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('convenehub_user');
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
      if (parsedUser.role !== 'promoter') {
        setError('You must be logged in as a promoter to access this dashboard.');
        setLoading(false);
        return;
      }
    } else {
      setError('Please login as a promoter.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && user.role === 'promoter') {
      loadPromotionData();
    }
  }, [user]);

  const loadPromotionData = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('convenehub_token');
      if (!token) {
        setError('Authentication required. Please login again.');
        setLoading(false);
        return;
      }
      const [eventsRes, promoterRes] = await Promise.all([
        fetchEvents(),
        fetchPromoterAssignments(token)
      ]);
      setEvents(eventsRes.data || []);
      setPromoterData(promoterRes.data);
    } catch (err) {
      console.error('Promoter data load error:', err);
      setError(err.response?.data?.message || 'Unable to load promotion data.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    const token = localStorage.getItem('convenehub_token');
    if (!token) {
      setStatus('Please login as a promoter.');
      return;
    }

    try {
      const response = await assignPromoterToEvent(
        {
          promoterEmail: user?.email,
          eventId: form.eventId,
          commissionRate: form.commissionRate
        },
        token
      );
      setStatus(`Referral link generated: ${response.data.referralLink}`);
      setForm({ eventId: '', commissionRate: '' });
      loadPromotionData();
    } catch (error) {
      setStatus(error.response?.data?.message || 'Failed to generate referral link.');
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const generateReferralLink = (eventId) => {
    const baseUrl = window.location.origin;
    const referralCode = promoterData?.promoter?.referralCode;
    if (!referralCode) return '';
    return `${baseUrl}/events/${eventId}?ref=${referralCode}`;
  };

  const shareOnWhatsApp = (link, eventTitle) => {
    const message = `🎟️ Check out this amazing event: ${eventTitle}\n\nBook your tickets now and get exclusive access!\n\n${link}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const shareOnFacebook = (link, eventTitle) => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(`🎟️ ${eventTitle} - Book your tickets now!`)}`;
    window.open(facebookUrl, '_blank');
  };

  const createPromoterProfile = async () => {
    setStatus('');
    try {
      const token = localStorage.getItem('convenehub_token');
      if (!token) {
        setStatus('Please login as a promoter.');
        return;
      }

      const response = await fetch('/api/promoters/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setStatus('Promoter profile created successfully! You can now generate referral links.');
        loadPromotionData(); // Reload data
      } else {
        const errorData = await response.json();
        setStatus(errorData.message || 'Failed to create promoter profile.');
      }
    } catch (error) {
      setStatus('Failed to create promoter profile. Please try again.');
    }
  };

  if (error) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-8 text-center">
          <div className="text-4xl mb-4">🚫</div>
          <h1 className="text-2xl font-semibold text-rose-900">{error}</h1>
          <p className="text-rose-700 mt-3 mb-6">Only promoters can access this dashboard.</p>
          <Link to="/login" className="inline-block rounded-2xl bg-rose-600 px-6 py-2 text-white hover:bg-rose-700">
            Login as Promoter
          </Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-semibold">Promoter Dashboard</h1>
          <p className="mt-3 text-slate-600">Loading your promoter data...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Promoter Dashboard</h1>
        <p className="mt-3 text-slate-600">Generate referral links for events and earn commission on every ticket sold through your link.</p>
        {user ? (
          <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-slate-700">Signed in as {user.name} ({user.email})</p>
        ) : (
          <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">Please login to access the promoter dashboard.</p>
        )}
        {status && <p className="mt-4 rounded-2xl bg-green-50 px-4 py-3 text-green-700 font-medium">{status}</p>}
      </div>

      {/* Promoter Stats */}
      {promoterData && promoterData.promoter ? (
        <div className="grid gap-6 md:grid-cols-4">
          <div className="rounded-3xl bg-slate-900 text-white p-6">
            <div className="text-3xl font-bold">💰</div>
            <p className="mt-2 text-slate-300">Commission Rate</p>
            <p className="text-3xl font-semibold mt-1">{promoterData.promoter?.commissionRate ? (promoterData.promoter.commissionRate * 100).toFixed(1) : 0}%</p>
          </div>
          <div className="rounded-3xl bg-slate-900 text-white p-6">
            <div className="text-3xl font-bold">🔗</div>
            <p className="mt-2 text-slate-300">Referral Code</p>
            <p className="text-lg font-semibold mt-1 break-all">{promoterData.promoter?.referralCode || 'Not assigned'}</p>
          </div>
          <div className="rounded-3xl bg-slate-900 text-white p-6">
            <div className="text-3xl font-bold">📊</div>
            <p className="mt-2 text-slate-300">Total Sales</p>
            <p className="text-3xl font-semibold mt-1">{promoterData.promoter?.totalSales || 0}</p>
          </div>
          <div className="rounded-3xl bg-slate-900 text-white p-6">
            <div className="text-3xl font-bold">💵</div>
            <p className="mt-2 text-slate-300">Total Earnings</p>
            <p className="text-2xl font-semibold mt-1">₹{(promoterData.promoter?.totalEarnings || 0).toFixed(2)}</p>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 p-8 text-center">
          <div className="text-4xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold text-amber-900 mb-2">Create Your Promoter Profile</h3>
          <p className="text-amber-700 mb-6">Set up your promoter account to start earning commissions on ticket referrals.</p>
          <button
            onClick={createPromoterProfile}
            className="rounded-2xl bg-amber-600 px-6 py-3 text-white hover:bg-amber-700 font-semibold"
          >
            Create Promoter Profile
          </button>
        </div>
      )}

      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold">Generate Referral Link</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Select event to promote</span>
            <select
              name="eventId"
              value={form.eventId}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              required
            >
              <option value="">Choose an event</option>
              {events.map((event) => (
                <option key={event._id} value={event._id}>{event.title}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Commission rate (%)</span>
            <input
              name="commissionRate"
              type="number"
              min="0"
              step="0.1"
              value={form.commissionRate}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              placeholder="10"
              required
            />
          </label>

          <button type="submit" className="rounded-2xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-800">
            Generate Referral Link
          </button>
        </form>

        {status && (
          <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <p className="font-medium">{status}</p>
            {status.includes('ref=') && (
              <button
                onClick={() => handleCopyCode(status)}
                className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline"
              >
                {copiedCode === status ? '✓ Copied!' : 'Copy link'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Referral Links Section */}
      {promoterData?.promoter?.referralCode && (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-emerald-900">🔗 Your Referral Links</h2>
          <p className="mt-2 text-emerald-700">Share these links to earn commissions on ticket sales.</p>

          <div className="mt-6 space-y-4">
            {events.map((event) => {
              const referralLink = generateReferralLink(event._id);
              return (
                <div key={event._id} className="rounded-3xl bg-white border border-emerald-200 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-emerald-900">{event.title}</h3>
                      <p className="text-sm text-emerald-700 mt-1">
                        📅 {new Date(event.date).toLocaleDateString()} • 📍 {event.venue}
                      </p>
                      {event.ticketTiers?.length > 0 && (
                        <p className="text-sm text-emerald-600 mt-2">
                          From ₹{Math.min(...event.ticketTiers.map(t => t.price))}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleCopyCode(referralLink)}
                        className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 font-medium"
                      >
                        {copiedCode === referralLink ? '✓ Copied!' : '📋 Copy Link'}
                      </button>

                      <div className="flex gap-1">
                        <button
                          onClick={() => shareOnWhatsApp(referralLink, event.title)}
                          className="rounded-lg bg-green-600 p-2 text-white hover:bg-green-700"
                          title="Share on WhatsApp"
                        >
                          📱
                        </button>
                        <button
                          onClick={() => shareOnFacebook(referralLink, event.title)}
                          className="rounded-lg bg-blue-600 p-2 text-white hover:bg-blue-700"
                          title="Share on Facebook"
                        >
                          📘
                        </button>
                        <button
                          onClick={() => shareOnTwitter(referralLink, event.title)}
                          className="rounded-lg bg-sky-500 p-2 text-white hover:bg-sky-600"
                          title="Share on Twitter"
                        >
                          🐦
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-emerald-50 p-3">
                    <p className="text-xs text-emerald-700 font-medium mb-1">Referral Link:</p>
                    <p className="text-xs text-emerald-900 font-mono break-all">{referralLink}</p>
                  </div>

                  <div className="mt-3 flex items-center gap-4 text-sm text-emerald-700">
                    <span>💰 Commission: {promoterData.promoter.commissionRate * 100}% per ticket</span>
                    <span>🎫 Your Code: <span className="font-mono font-semibold">{promoterData.promoter.referralCode}</span></span>
                  </div>
                </div>
              );
            })}
          </div>

          {events.length === 0 && (
            <div className="mt-6 text-center text-emerald-700">
              <p>No events available to promote yet.</p>
              <p className="text-sm mt-2">Check back later for new events to share!</p>
            </div>
          )}
        </div>
      )}

      <div className="rounded-3xl bg-slate-50 p-8 shadow-sm">
        <h2 className="text-2xl font-semibold">Available events to promote</h2>
        {loading ? (
          <p className="mt-4 text-slate-700">Loading events...</p>
        ) : events.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <div key={event._id} className="rounded-3xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900 line-clamp-2">{event.title}</h3>
                <p className="mt-2 text-sm text-slate-600">📅 {new Date(event.date).toLocaleDateString()}</p>
                <p className="text-sm text-slate-600">📍 {event.venue}</p>
                {event.ticketTiers?.length > 0 && (
                  <p className="text-sm text-slate-600 mt-2">From ₹{Math.min(...event.ticketTiers.map(t => t.price))}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 text-center text-slate-600">No events available to promote at this time.</div>
        )}
      </div>
    </section>
  );
};

export default PromoterDashboard;
