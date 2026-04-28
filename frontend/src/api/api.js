import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

export const fetchEvents = () => api.get('/events');
export const fetchEventById = (eventId) => api.get(`/events/${eventId}`);
export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);
export const createEvent = (payload, token) => api.post('/events', payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const deleteEvent = (eventId, token) => api.delete(`/events/${eventId}`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const buyTicket = (payload, token) => api.post('/tickets/purchase', payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const assignPromoter = (payload, token) => api.post('/promoters/assign', payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const fetchMyEvents = (token) => api.get('/events/my-events', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const fetchEventAnalytics = (eventId, token) => api.get(`/analytics/event/${eventId}`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const fetchMyTickets = (token) => api.get('/tickets/my', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
export const checkInTicket = (ticketId, token) => api.post(`/tickets/${ticketId}/checkin`, {}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

// Admin API endpoints
export const fetchPlatformAnalytics = (token) => api.get('/admin/platform/analytics', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchAdminUsers = (token) => api.get('/admin/users', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const updateUserRole = (userId, payload, token) => api.put(`/admin/users/${userId}`, payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchAdminTenants = (token) => api.get('/admin/tenants', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const createTenant = (payload, token) => api.post('/admin/tenants', payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const updateTenantStatus = (tenantId, payload, token) => api.put(`/admin/tenants/${tenantId}`, payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchAdminEvents = (token) => api.get('/admin/events', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const deleteAdminEvent = (eventId, token) => api.delete(`/admin/events/${eventId}`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchPromoterAssignments = (token) => api.get('/promoters/my-assignments', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchPromoterDashboard = (token) => api.get('/promoters/dashboard', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchPromoterPerformance = (eventId, token) => api.get(`/promoters/performance/${eventId}`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const trackPromoterSale = (payload, token) => api.post('/promoters/track-sale', payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const assignPromoterToEvent = (payload, token) => api.post('/promoters/assign', payload, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const fetchEventPromoters = (eventId, token) => api.get(`/promoters/event/${eventId}`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export default api;
