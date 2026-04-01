import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data)
};

// Jobs
export const jobsAPI = {
  getAll: (params) => API.get('/jobs', { params }),
  getOne: (id) => API.get(`/jobs/${id}`),
  create: (data) => API.post('/jobs', data),
  update: (id, data) => API.put(`/jobs/${id}`, data),
  delete: (id) => API.delete(`/jobs/${id}`)
};

// Applications
export const applicationsAPI = {
  apply: (data) => API.post('/applications', data),
  getMy: () => API.get('/applications/my'),
  getForJob: (jobId) => API.get(`/applications/job/${jobId}`),
  updateStatus: (id, data) => API.put(`/applications/${id}/status`, data),
  getStats: () => API.get('/applications/stats/overview')
};

// Admin
export const adminAPI = {
  getEmployers: (status) => API.get('/admin/employers', { params: { status } }),
  approveEmployer: (id) => API.put(`/admin/employers/${id}/approve`),
  rejectEmployer: (id) => API.put(`/admin/employers/${id}/reject`),
  getAnalytics: () => API.get('/admin/analytics'),
  getPlacements: () => API.get('/admin/placements')
};

// Notifications
export const notificationsAPI = {
  getAll: (params) => API.get('/notifications', { params }),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all/mark')
};

// Feedback
export const feedbackAPI = {
  submit: (data) => API.post('/feedback', data),
  getMy: () => API.get('/feedback/my'),
  getForJob: (jobId) => API.get(`/feedback/job/${jobId}`),
  getAdmin: () => API.get('/feedback/admin'),
  resolve: (id) => API.put(`/feedback/${id}/resolve`)
};

// AI Service
const AI_API = axios.create({
  baseURL: 'http://localhost:8000/api'
});

export const aiAPI = {
  matchJobs: (data) => AI_API.post('/match', data),
  analyzeGap: (data) => AI_API.post('/gap', data),
  analyzeSentiment: (data) => AI_API.post('/sentiment', data)
};

export default API;
