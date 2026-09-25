import axios from 'axios';

/**
 * In local dev: VITE_API_URL is not set → baseURL = '/api' → Vite proxies to http://localhost:5000
 * In production (Vercel): VITE_API_URL = 'https://your-backend.onrender.com/api' → used directly
 */
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
  withCredentials: false,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ml_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // Only redirect if not already on auth pages
      const path = window.location.pathname;
      if (!path.startsWith('/login') && !path.startsWith('/register')) {
        localStorage.removeItem('ml_token');
        localStorage.removeItem('ml_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ─── Users / Profile ─────────────────────────────────────────────────────────
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

// ─── Mentors ─────────────────────────────────────────────────────────────────
export const mentorAPI = {
  getAll: (params) => api.get('/mentors', { params }),
  getById: (id) => api.get(`/mentors/${id}`),
  getRecommended: () => api.get('/mentors/recommended'),
};

// ─── Mentorship Requests ──────────────────────────────────────────────────────
export const requestAPI = {
  send: (data) => api.post('/requests', data),
  getAll: () => api.get('/requests'),
  accept: (id) => api.put(`/requests/${id}/accept`),
  reject: (id) => api.put(`/requests/${id}/reject`),
  cancel: (id) => api.put(`/requests/${id}/cancel`),
};

// ─── Sessions ────────────────────────────────────────────────────────────────
export const sessionAPI = {
  book: (data) => api.post('/sessions', data),
  getAll: () => api.get('/sessions'),
  getById: (id) => api.get(`/sessions/${id}`),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  delete: (id) => api.delete(`/sessions/${id}`),
};

// ─── Messages ────────────────────────────────────────────────────────────────
export const messageAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getMessages: (conversationId) => api.get(`/messages/${conversationId}`),
  send: (data) => api.post('/messages', data),
};

// ─── Ratings ─────────────────────────────────────────────────────────────────
export const ratingAPI = {
  submit: (data) => api.post('/ratings', data),
  getMentorRatings: (mentorId) => api.get(`/ratings/mentor/${mentorId}`),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export default api;
