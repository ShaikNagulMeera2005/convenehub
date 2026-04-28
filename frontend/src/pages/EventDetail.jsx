import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link, useSearchParams } from 'react-router-dom';
import { buyTicket, fetchEventById } from '../api/api.js';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const promoterReferralCode = searchParams.get('ref');
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState({ tier: null, quantity: 1 });
  const [attendeeInfo, setAttendeeInfo] = useState({ name: '', age: '', mobile: '' });
  const [status, setStatus] = useState('');
  const [purchasedTickets, setPurchasedTickets] = useState(null);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await fetchEventById(id);
        setEvent(response.data);
        setSelected({ tier: response.data.ticketTiers[0] || null, quantity: 1 });
      } catch (err) {
        setError('Unable to load event details.');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id]);

  const eventEnded = useMemo(() => {
    if (!event) return false;
    return new Date(event.date) < new Date();
  }, [event]);

  const price = useMemo(() => {
    if (!selected.tier) return 0;
    return selected.tier.price * selected.quantity;
  }, [selected]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');

    if (eventEnded) {
      setStatus('This event has already ended. Ticket booking is closed.');
      return;
    }

    const user = localStorage.getItem('convenehub_user');
    const token = localStorage.getItem('convenehub_token');
    if (!user || !token) {
      navigate('/login');
      return;
    }

    if (!selected.tier) {
      setStatus('Please choose a ticket tier.');
      return;
    }
    
    const trimmedName = attendeeInfo.name?.trim() || '';
    const trimmedMobile = attendeeInfo.mobile?.trim() || '';
    const age = Number(attendeeInfo.age);
    
    if (!trimmedName) {
      setStatus('Attendee name is required.');
      return;
    }
    if (!age || age <= 0) {
      setStatus('Valid attendee age is required.');
      return;
    }
    if (!trimmedMobile) {
      setStatus('Attendee mobile number is required.');
      return;
    }

    try {
      const response = await buyTicket(
        {
          eventId: id,
          type: selected.tier.name,
          price: selected.tier.price,
          quantity: selected.quantity,
          attendeeName: trimmedName,
          attendeeAge: age,
          attendeeMobile: trimmedMobile,
          promoterReferralCode: promoterReferralCode || undefined
        },
        token
      );
      setStatus(response.data.message || 'Ticket purchased successfully!');
      setPurchasedTickets(response.data.tickets);
      // Also store in localStorage for My Tickets page
      if (response.data.tickets?.length) {
        localStorage.setItem('latest_qr', response.data.tickets[0].qrCode);
      }
    } catch (err) {
      setStatus(err.response?.data?.message || 'Ticket purchase failed.');
    }
  };

  if (loading) return <p className="text-slate-700">Loading event...</p>;
  if (error) return <p className="text-rose-600">{error}</p>;
  if (!event) return null;

  return (
    <section className="space-y-6">
      {/* Referral Banner */}
      {promoterReferralCode && (
        <div className="rounded-3xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-6 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🎯</div>
            <div>
              <h3 className="text-lg font-semibold">Special Referral Offer!</h3>
              <p className="text-emerald-100">You're booking through a promoter referral. Support goes directly to our community promoters!</p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">{event.title}</h1>
        <p className="mt-3 text-slate-600">{event.description}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm text-slate-500">
          <span>Date: {new Date(event.date).toLocaleDateString()}</span>
          <span>Venue: {event.venue}</span>
          <span>Campus: {event.campus || 'N/A'}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">Ticket tiers</h2>
          <div className="mt-6 space-y-4">
            {event.ticketTiers.map((tier) => (
              <label
                key={tier.name}
                className={`flex cursor-pointer items-center gap-4 rounded-3xl border p-4 hover:border-slate-400 ${tier.name === 'VIP' ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-white'}`}
              >
                <input
                  type="radio"
                  name="tier"
                  checked={selected.tier?.name === tier.name}
                  onChange={() => setSelected({ tier, quantity: 1 })}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-semibold">{tier.name}</p>
                    {tier.name === 'VIP' && (
                      <span className="rounded-full bg-amber-500 px-2 py-1 text-xs font-semibold text-white">Gold</span>
                    )}
                  </div>
                  <p className="text-slate-600">Price: ₹{tier.price}</p>
                  <p className="text-slate-500">Quantity available: {tier.quantity - tier.sold}</p>
                  {tier.name === 'VIP' && (
                    <div className="mt-3 rounded-2xl bg-amber-100 p-3 text-sm text-amber-900">
                      <p className="font-semibold">VIP perks included:</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-900">
                        <li>Free food</li>
                        <li>Refreshments included</li>
                        <li>Priority seating</li>
                      </ul>
                    </div>
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">Book ticket</h2>
          {eventEnded && (
            <div className="rounded-2xl bg-rose-50 p-4 text-rose-700">
              This event has already ended. Ticket booking is closed.
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Name</label>
              <input
                type="text"
                value={attendeeInfo.name}
                onChange={(e) => setAttendeeInfo({ ...attendeeInfo, name: e.target.value })}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                placeholder="Attendee full name"
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Age</label>
                <input
                  type="number"
                  min="1"
                  value={attendeeInfo.age}
                  onChange={(e) => setAttendeeInfo({ ...attendeeInfo, age: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  placeholder="Age"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Mobile</label>
                <input
                  type="tel"
                  value={attendeeInfo.mobile}
                  onChange={(e) => setAttendeeInfo({ ...attendeeInfo, mobile: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  placeholder="Mobile number"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Quantity</label>
              <input
                type="number"
                min="1"
                max="10"
                value={selected.quantity}
                onChange={(e) => setSelected({ ...selected, quantity: Number(e.target.value) })}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              />
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 text-slate-700">
              <p className="text-sm">Selected tier: {selected.tier?.name || 'None'}</p>
              <p className="text-sm">Total price: ₹{price}</p>
              {promoterReferralCode && (
                <p className="text-sm mt-2 text-emerald-600 font-medium">✓ Promoter referral: {promoterReferralCode}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={eventEnded}
              className={`w-full rounded-2xl px-4 py-3 text-white ${eventEnded ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800'}`}
            >
              Purchase ticket
            </button>
          </form>
          {status && <p className="mt-4 text-sm text-slate-700">{status}</p>}
        </div>
      </div>

      {/* Purchased Tickets Display */}
      {purchasedTickets && purchasedTickets.length > 0 && (
        <div className="rounded-3xl bg-green-50 border border-green-200 p-8">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🎉</div>
            <h2 className="text-2xl font-semibold text-green-900">Tickets Purchased Successfully!</h2>
            <p className="text-green-700 mt-2">Your QR codes are ready for check-in at the event.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {purchasedTickets.map((ticket, index) => (
              <div key={ticket._id} className="rounded-3xl bg-white p-6 shadow-sm border border-green-200">
                <div className="text-center">
                  <h3 className="font-semibold text-slate-900">{event.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">Ticket #{index + 1}</p>
                  <p className="text-sm text-slate-600">Type: {ticket.type}</p>
                  <p className="text-sm text-slate-600">Price: ₹{ticket.price}</p>
                  <p className="text-sm text-slate-600">Event Date: {new Date(event.date).toLocaleDateString()}</p>
                  <p className="text-sm text-slate-600">Attendee: {ticket.attendeeName}</p>
                  <p className="text-sm text-slate-600">Age: {ticket.attendeeAge}</p>
                  <p className="text-sm text-slate-600">Phone: {ticket.attendeeMobile}</p>
                </div>
                {ticket.qrCode && (
                  <div className="mt-4 text-center">
                    <div className="bg-slate-50 rounded-2xl p-4 inline-block">
                      <img
                        src={ticket.qrCode}
                        alt={`QR Code for ticket ${ticket.ticketNumber}`}
                        className="h-32 w-32 object-contain mx-auto"
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2">Scan this QR code at check-in</p>
                  </div>
                )}

                <div className="mt-4 text-center">
                  <Link
                    to="/my-tickets"
                    className="inline-block rounded-2xl bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
                  >
                    View All Tickets
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-6">
            <p className="text-sm text-green-700 mb-4">
              💡 <strong>Next Steps:</strong> Save these QR codes or visit "My Tickets" to check-in on event day.
            </p>
            <div className="flex gap-4 justify-center">
              <Link
                to="/my-tickets"
                className="rounded-2xl bg-green-600 px-6 py-3 text-white hover:bg-green-700"
              >
                View All My Tickets
              </Link>
              <Link
                to="/events"
                className="rounded-2xl border border-green-600 px-6 py-3 text-green-700 hover:bg-green-50"
              >
                Browse More Events
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default EventDetail;
