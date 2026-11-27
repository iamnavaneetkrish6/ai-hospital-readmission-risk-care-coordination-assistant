import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  timeout: 15000,
});

export const dashboardApi = {
  getSummary: () => api.get('/dashboard/summary').then(res => res.data),
};

export const patientsApi = {
  getAll: () => api.get('/patients').then(res => res.data),
  getDetails: (id) => api.get(`/patients/${id}`).then(res => res.data),
  getRecommendations: (id) => api.get(`/patients/${id}/recommendations`).then(res => res.data),
  importCsv: (formData) => api.post('/patients/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(res => res.data),
};

export const worklistApi = {
  getPendingReviews: () => api.get('/worklist/pending-reviews').then(res => res.data),
  getTasks: (status) => api.get('/worklist/tasks', { params: { status } }).then(res => res.data),
};

export const reviewsApi = {
  submitReview: (payload) => api.post('/reviews', payload).then(res => res.data),
};

export const followupsApi = {
  logFollowup: (payload) => api.post('/followups', payload).then(res => res.data),
};

export default api;
