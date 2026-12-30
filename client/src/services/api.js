import axios from 'axios';

// Storage keys shared with AuthContext so interceptors and React state stay synchronized.
export const TOKEN_STORAGE_KEY = 'eventhub_token';
export const USER_STORAGE_KEY = 'eventhub_user';

// Read backend base URL from Vite environment variables, defaulting to localhost in development.
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/+$/,
  ''
);

// Centralized Axios client configured with base URL and JSON defaults.
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: automatically attach JWT Bearer token if a user is signed in.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: broadcast an auth-expired event on 401 responses from protected endpoints
// (excluding login/register where 401 simply means invalid credentials).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthCredentialRoute =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthCredentialRoute && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('eventhub:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export default api;
