import { Link } from 'react-router-dom';

const Home = () => {
  const user = JSON.parse(localStorage.getItem('convenehub_user') || 'null');

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-800 p-10 text-white shadow-2xl shadow-indigo-500/20">
        <h1 className="text-4xl font-semibold">Welcome to ConveneHub</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-200">
          {user
            ? `Hello ${user.name}! Discover amazing events, book tickets, and manage your experience.`
            : 'Discover amazing events, book tickets with QR codes, and enjoy seamless check-ins.'
          }
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            to="/events"
            className="inline-flex rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100"
          >
            Browse Events
          </Link>
          {!user && (
            <Link
              to="/login"
              className="inline-flex rounded-2xl border border-white px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-100 hover:text-slate-900"
            >
              Get Started
            </Link>
          )}
        </div>
      </div>

      {!user && (
        <div className="rounded-3xl bg-blue-50 border border-blue-200 p-6">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">New to ConveneHub? Here's how it works:</h2>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center">
              <div className="text-2xl mb-2">1️⃣</div>
              <h3 className="font-semibold text-blue-900">Register</h3>
              <p className="text-sm text-blue-700">Create your account</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">2️⃣</div>
              <h3 className="font-semibold text-blue-900">Browse Events</h3>
              <p className="text-sm text-blue-700">Find events you love</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">3️⃣</div>
              <h3 className="font-semibold text-blue-900">Buy Tickets</h3>
              <p className="text-sm text-blue-700">Get QR codes instantly</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">4️⃣</div>
              <h3 className="font-semibold text-blue-900">Check-in</h3>
              <p className="text-sm text-blue-700">Scan QR at the event</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-100 via-slate-50 to-white p-6 shadow-lg shadow-sky-200/20">
          <h2 className="text-xl font-semibold text-sky-900">🎫 Easy Ticketing</h2>
          <p className="mt-3 text-slate-600">Book tickets instantly with multiple payment options and receive QR codes immediately.</p>
        </article>
        <article className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-100 via-slate-50 to-white p-6 shadow-lg shadow-indigo-200/20">
          <h2 className="text-xl font-semibold text-indigo-900">📱 QR Check-in</h2>
          <p className="mt-3 text-slate-600">Skip the lines with digital tickets. Just scan your QR code at the entrance.</p>
        </article>
        <article className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-100 via-slate-50 to-white p-6 shadow-lg shadow-emerald-200/20">
          <h2 className="text-xl font-semibold text-emerald-900">📊 Event Management</h2>
          <p className="mt-3 text-slate-600">Organizers get powerful analytics and promoters earn commissions on referrals.</p>
        </article>
      </div>
    </section>
  );
};

export default Home;
