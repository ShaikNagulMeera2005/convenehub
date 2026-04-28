import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import OrganizerDashboard from './pages/OrganizerDashboard.jsx';
import AnalyticsDashboard from './pages/AnalyticsDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Login from './pages/Login.jsx';
import Events from './pages/Events.jsx';
import EventDetail from './pages/EventDetail.jsx';
import PromoterDashboard from './pages/PromoterDashboard.jsx';
import MyTickets from './pages/MyTickets.jsx';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/organizer" element={<OrganizerDashboard />} />
          <Route path="/analytics" element={<AnalyticsDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/promoters" element={<PromoterDashboard />} />
          <Route path="/my-tickets" element={<MyTickets />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
