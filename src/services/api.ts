import axios from 'axios';
import type { ApiErrorResponse } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response?.status === 401) {
          window.location.href = '/login';
      }

      if (error.response?.data) {
          const apiError = error.response.data as ApiErrorResponse;
          console.error(`API Error: ${apiError.status} - ${apiError.error}: ${apiError.message}`);
          return Promise.reject(apiError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
