import axios from 'axios';
import type { ApiErrorResponse } from '../types';

// Create Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response Interceptor to handle 401s
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // 401 Unauthorized -> Redirect to login handled by router or app state usually,
      // but here we can just reject.
      if (error.response?.status === 401) {
          // window.location.href = '/login'; // Optional: force redirect
      }

      // Handle Backend API Errors
      if (error.response?.data) {
          const apiError = error.response.data as ApiErrorResponse;
          console.error(`API Error: ${apiError.status} - ${apiError.error}: ${apiError.message}`);
          return Promise.reject(apiError); // Reject with the structured error
      }
    }
    return Promise.reject(error);
  }
);

export default api;
