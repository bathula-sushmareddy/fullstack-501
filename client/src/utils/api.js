import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

// Sports API
export const sportsAPI = {
  getSports: () => api.get('/sports'),
  getSport: (id) => api.get(`/sports/${id}`),
  createSport: (sportData) => api.post('/sports', sportData),
  updateSport: (id, sportData) => api.put(`/sports/${id}`, sportData),
  deleteSport: (id) => api.delete(`/sports/${id}`),
};

// Sessions API
export const sessionsAPI = {
  getSessions: (params = {}) => api.get('/sessions', { params }),
  getSession: (id) => api.get(`/sessions/${id}`),
  createSession: (sessionData) => api.post('/sessions', sessionData),
  updateSession: (id, sessionData) => api.put(`/sessions/${id}`, sessionData),
  joinSession: (id) => api.post(`/sessions/${id}/join`),
  leaveSession: (id) => api.post(`/sessions/${id}/leave`),
  cancelSession: (id) => api.delete(`/sessions/${id}`),
};

// Reports API
export const reportsAPI = {
  getSessionReports: (params = {}) => api.get('/reports/sessions', { params }),
  getUserReports: () => api.get('/reports/users'),
  getSportsReports: () => api.get('/reports/sports'),
};

export default api;

