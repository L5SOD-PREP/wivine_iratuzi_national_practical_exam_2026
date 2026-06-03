// =============================================
// API Service
// Axios instance with session-based auth
// =============================================

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // Important for session cookies
});

// =============================================
// AUTH APIs
// =============================================
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  validateSession: () => api.get('/auth/session'),
  getSecurityQuestion: (username) => api.post('/auth/forgot-password/get-question', { username }),
  verifySecurityAnswer: (username, answer) => api.post('/auth/forgot-password/verify-answer', { username, answer }),
  resetPassword: (username, newPassword) => api.post('/auth/forgot-password/reset', { username, newPassword })
};

// =============================================
// EMPLOYEE APIs
// =============================================
export const employeeAPI = {
  getAll: () => api.get('/employees'),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  search: (term) => api.get(`/employees/search?q=${encodeURIComponent(term)}`),
  getOnLeaveReport: () => api.get('/employees/report/on-leave'),
  getAllEmployeesReport: () => api.get('/employees/report/all')
};

// =============================================
// DEPARTMENT APIs
// =============================================
export const departmentAPI = {
  getAll: () => api.get('/departments'),
  getById: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`)
};

// =============================================
// POSITION APIs
// =============================================
export const positionAPI = {
  getAll: () => api.get('/positions'),
  getById: (id) => api.get(`/positions/${id}`),
  create: (data) => api.post('/positions', data),
  update: (id, data) => api.put(`/positions/${id}`, data),
  delete: (id) => api.delete(`/positions/${id}`)
};

// =============================================
// USER APIs
// =============================================
export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getEmployeesWithoutAccounts: () => api.get('/users/employees-without-accounts')
};

export default api;
