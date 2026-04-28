import { useEffect, useState } from 'react';
import { fetchPlatformAnalytics, fetchAdminUsers, fetchAdminTenants, updateUserRole, updateTenantStatus, createTenant, fetchAdminEvents, deleteAdminEvent } from '../api/api.js';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [editingUser, setEditingUser] = useState(null);
  const [tenantForm, setTenantForm] = useState({ name: '', campus: '', description: '' });

  useEffect(() => {
    const stored = localStorage.getItem('convenehub_user');
    if (stored) {
      const parsedUser = JSON.parse(stored);
      if (parsedUser.role !== 'admin') {
        setStatus('Access denied. Admin only.');
        return;
      }
      setUser(parsedUser);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    const token = localStorage.getItem('convenehub_token');
    if (!token) {
      setStatus('Please login as admin.');
      setLoading(false);
      return;
    }

    try {
      const [analyticsRes, usersRes, tenantsRes, eventsRes] = await Promise.all([
        fetchPlatformAnalytics(token),
        fetchAdminUsers(token),
        fetchAdminTenants(token),
        fetchAdminEvents(token)
      ]);

      setAnalytics(analyticsRes.data);
      setUsers(usersRes.data);
      setTenants(tenantsRes.data);
      setEvents(eventsRes.data);
    } catch (error) {
      setStatus('Failed to load admin data.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setStatus('');
    const token = localStorage.getItem('convenehub_token');

    try {
      await createTenant(tenantForm, token);
      setStatus('Tenant created successfully!');
      setTenantForm({ name: '', campus: '', description: '' });
      loadData();
    } catch (error) {
      setStatus(error.response?.data?.message || 'Failed to create tenant.');
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    const token = localStorage.getItem('convenehub_token');
    try {
      await updateUserRole(userId, { role: newRole }, token);
      setStatus(`User role updated to ${newRole}.`);
      setEditingUser(null);
      loadData();
    } catch (error) {
      setStatus('Failed to update user.');
    }
  };

  const handleUpdateTenantStatus = async (tenantId, newStatus) => {
    const token = localStorage.getItem('convenehub_token');
    try {
      await updateTenantStatus(tenantId, { status: newStatus }, token);
      setStatus(`Tenant status updated to ${newStatus}.`);
      loadData();
    } catch (error) {
      setStatus('Failed to update tenant.');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event and all associated tickets? This cannot be undone.')) {
      return;
    }
    const token = localStorage.getItem('convenehub_token');
    try {
      await deleteAdminEvent(eventId, token);
      setStatus('Event deleted successfully.');
      setEvents(events.filter((e) => e._id !== eventId));
    } catch (error) {
      setStatus('Failed to delete event.');
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <section className="rounded-3xl bg-rose-50 border border-rose-200 p-8 text-center">
        <h1 className="text-2xl font-semibold text-rose-900 mb-2">Access Denied</h1>
        <p className="text-rose-700 mb-4">You must be logged in as an admin to access this page.</p>
        <Link to="/login" className="inline-block rounded-2xl bg-rose-600 px-6 py-2 text-white hover:bg-rose-700">
          Login as Admin
        </Link>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-lg">
          <h1 className="text-4xl font-semibold">Admin Dashboard</h1>
          <p className="mt-3 text-slate-200">Loading admin data...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-lg">
        <h1 className="text-4xl font-semibold">Admin Dashboard</h1>
        <p className="mt-3 text-slate-200">Manage platform, users, and tenants</p>
        {status && <p className="mt-4 rounded-2xl bg-slate-800 px-4 py-2 text-sm">{status}</p>}
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
        {['overview', 'users', 'events', 'tenants'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-slate-900 text-slate-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="text-3xl font-bold text-slate-900">{analytics.totalUsers}</div>
              <div className="text-sm text-slate-600 mt-2">Total Users</div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="text-3xl font-bold text-slate-900">{analytics.totalEvents}</div>
              <div className="text-sm text-slate-600 mt-2">Total Events</div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="text-3xl font-bold text-slate-900">{analytics.totalTickets}</div>
              <div className="text-sm text-slate-600 mt-2">Total Tickets</div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="text-3xl font-bold text-slate-900">₹{analytics.totalRevenue}</div>
              <div className="text-sm text-slate-600 mt-2">Total Revenue</div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="text-3xl font-bold text-slate-900">{analytics.attendanceRate}%</div>
              <div className="text-sm text-slate-600 mt-2">Attendance Rate</div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-4">Users by Role</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {analytics.usersByRole?.map(role => (
                <div key={role._id} className="rounded-2xl bg-slate-50 p-4 text-center">
                  <div className="text-2xl font-bold text-slate-900">{role.count}</div>
                  <div className="text-sm text-slate-600 mt-1 capitalize">{role._id}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-8 shadow-sm overflow-x-auto">
            <h2 className="text-2xl font-semibold mb-6">User Management</h2>
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200">
                <tr>
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">Role</th>
                  <th className="text-left py-3 px-4">Campus</th>
                  <th className="text-left py-3 px-4">Joined</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{u.name}</td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4">
                      {editingUser === u._id ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUserRole(u._id, e.target.value)}
                          className="rounded-lg border border-slate-200 px-2 py-1"
                        >
                          <option value="attendee">Attendee</option>
                          <option value="organizer">Organizer</option>
                          <option value="promoter">Promoter</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.campus || 'N/A'}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => setEditingUser(editingUser === u._id ? null : u._id)}
                        className="text-sm rounded-lg bg-slate-900 text-white px-3 py-1 hover:bg-slate-800"
                      >
                        {editingUser === u._id ? 'Done' : 'Edit'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Events Tab */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-6">Event Management</h2>
            {events.length > 0 ? (
              <div className="space-y-4">
                {events.map(event => (
                  <div key={event._id} className="rounded-2xl border border-slate-200 p-6 flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-slate-900">{event.title}</h3>
                      <p className="text-slate-600 mt-1">📅 {new Date(event.date).toLocaleDateString()} • 📍 {event.venue}</p>
                      <p className="text-sm text-slate-500 mt-1">Organizer: {event.organizerId?.name || 'Unknown'}</p>
                      <p className="text-sm text-slate-500">Capacity: {event.capacity} • Tiers: {event.ticketTiers?.length || 0}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      className="rounded-2xl bg-rose-500 text-white px-4 py-2 hover:bg-rose-600 whitespace-nowrap ml-4"
                    >
                      Delete Event
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-600">No events found.</div>
            )}
          </div>
        </div>
      )}

      {/* Tenants Tab */}
      {activeTab === 'tenants' && (
        <div className="space-y-6">
          {/* Create Tenant Form */}
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-6">Create New Tenant</h2>
            <form onSubmit={handleCreateTenant} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <input
                  type="text"
                  value={tenantForm.name}
                  onChange={(e) => setTenantForm({ ...tenantForm, name: e.target.value })}
                  placeholder="Tenant Name"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  required
                />
                <input
                  type="text"
                  value={tenantForm.campus}
                  onChange={(e) => setTenantForm({ ...tenantForm, campus: e.target.value })}
                  placeholder="Campus/Location"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  required
                />
                <input
                  type="text"
                  value={tenantForm.description}
                  onChange={(e) => setTenantForm({ ...tenantForm, description: e.target.value })}
                  placeholder="Description"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                />
              </div>
              <button
                type="submit"
                className="rounded-2xl bg-slate-900 text-white px-6 py-3 hover:bg-slate-800"
              >
                Create Tenant
              </button>
            </form>
          </div>

          {/* Tenants List */}
          <div className="grid gap-6">
            {tenants.map(tenant => (
              <div key={tenant._id} className="rounded-3xl bg-white p-8 shadow-sm border border-slate-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-semibold">{tenant.name}</h3>
                    <p className="text-slate-600">📍 {tenant.campus}</p>
                    {tenant.description && <p className="text-slate-600 mt-2">{tenant.description}</p>}
                  </div>
                  <select
                    value={tenant.status}
                    onChange={(e) => handleUpdateTenantStatus(tenant._id, e.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 font-semibold"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>

                <div className="grid gap-4 md:grid-cols-4 text-center">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="text-2xl font-bold text-slate-900">{tenant.eventCount}</div>
                    <div className="text-sm text-slate-600">Events</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="text-2xl font-bold text-slate-900">{tenant.userCount}</div>
                    <div className="text-sm text-slate-600">Users</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="text-2xl font-bold text-slate-900">₹{tenant.totalRevenue}</div>
                    <div className="text-sm text-slate-600">Revenue</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="text-2xl font-bold text-slate-900">{tenant.admins?.length || 0}</div>
                    <div className="text-sm text-slate-600">Admins</div>
                  </div>
                </div>

                {tenant.admins?.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-sm font-semibold text-slate-700 mb-2">Tenant Admins:</p>
                    <div className="flex gap-2 flex-wrap">
                      {tenant.admins.map(admin => (
                        <span key={admin._id} className="rounded-full bg-slate-100 px-3 py-1 text-sm">
                          {admin.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;
