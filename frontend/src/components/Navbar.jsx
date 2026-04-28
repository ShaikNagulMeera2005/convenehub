import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('convenehub_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('convenehub_user');
    localStorage.removeItem('convenehub_token');
    setUser(null);
    navigate('/');
  };

  return (
    <header className="border-b border-slate-200 bg-white py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
        <Link to="/" className="text-xl font-bold text-slate-900">ConveneHub</Link>
        <nav className="flex items-center gap-4 text-slate-700">
          <Link to="/">Home</Link>
          <Link to="/events">Events</Link>
          
          {user?.role === 'organizer' && (
            <>
              <Link to="/organizer">Dashboard</Link>
              <Link to="/analytics">Analytics</Link>
            </>
          )}
          
          {user?.role === 'promoter' && (
            <Link to="/promoters">Promoter</Link>
          )}

          {user?.role === 'admin' && (
            <Link to="/admin" className="font-semibold text-blue-600">
              Admin Panel
            </Link>
          )}
          
          {user && (
            <Link to="/my-tickets">My Tickets</Link>
          )}
          
          {user ? (
            <>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                Hi, {user.name} ({user.role})
              </span>
              <button onClick={handleLogout} className="rounded-full bg-slate-900 px-4 py-1 text-sm text-white hover:bg-slate-800">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-slate-900 px-4 py-1 text-sm text-white hover:bg-slate-800">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
