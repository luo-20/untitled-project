import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

// Create a new Axios instance
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
});

// Request interceptor: add auth token to headers
api.interceptors.request.use(config => {
  const authStore = useAuthStore();
  if (authStore.isAuthenticated && authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// Response interceptor: handle 401 errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
    }
    return Promise.reject(error);
  }
);

// Helper function to get API instance with context
export const useApi = () => {
  return api;
};