import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  timeout: 15000,
});

// Interceptor to inject authenticated user identity headers
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('hms_auth_user');
    if (raw) {
      const user = JSON.parse(raw);
      if (user.token) {
        config.headers['Authorization'] = `Bearer ${user.token}`;
      }
      if (user.username) {
        config.headers['X-Username'] = user.username;
      }
      if (user.id) {
        config.headers['X-User-Id'] = user.id;
      }
      if (user.role) {
        config.headers['X-User-Role'] = user.role;
      }
    }
  } catch (e) {
    console.error('Error attaching auth headers:', e);
  }
  return config;
});

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials).then(res => res.data),
};

export const dashboardApi = {
  getSummary: () => api.get('/dashboard/summary').then(res => res.data),
};

export const patientsApi = {
  getAll: () => api.get('/patients').then(res => res.data),
  getDetails: (id) => api.get(`/patients/${id}`).then(res => res.data),
  getRecommendations: (id) => api.get(`/patients/${id}/recommendations`).then(res => res.data),
  getDischargeSummary: (id) => api.get(`/patients/${id}/discharge-summary`).then(res => res.data),
  importCsv: (formData) => api.post('/patients/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(res => res.data),
};

export const worklistApi = {
  getPendingReviews: () => api.get('/worklist/pending-reviews').then(res => res.data),
  getTasks: (status) => api.get('/worklist/tasks', { params: { status } }).then(res => res.data),
  triggerReminders: () => api.post('/worklist/trigger-reminders').then(res => res.data),
};

export const reviewsApi = {
  submitReview: (payload) => api.post('/reviews', payload).then(res => res.data),
};

export const followupsApi = {
  logFollowup: (payload) => api.post('/followups', payload).then(res => res.data),
};

export default api;
