/**
 * Axios API Client Configuration
 *
 * Creates and configures a pre-configured Axios instance for making HTTP requests
 * to the Laravel backend API. This module is imported by all components that need
 * to communicate with the server.
 *
 * Features:
 * - Base URL: Points to the Laravel API (default: http://localhost:8000/api/v1)
 * - Request interceptor: Automatically attaches the auth token from localStorage
 * - Response interceptor: Handles 401 errors by clearing auth and redirecting to login
 *
 * Usage: import api from '../api/axios'; then use api.get(), api.post(), etc.
 */

import axios from 'axios';

// Create an Axios instance with default configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1', // API base URL (configurable via .env)
  headers: {
    'Content-Type': 'application/json',  // Default content type for requests
    'Accept': 'application/json',         // Expect JSON responses from the API
  },
});

/**
 * Request Interceptor
 *
 * Runs before every outgoing request. Checks localStorage for a Sanctum auth token
 * and attaches it as a Bearer token in the Authorization header.
 * This ensures all API requests from authenticated users include their credentials.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Attach Sanctum token
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor
 *
 * Runs after every response. If the server returns a 401 Unauthorized error
 * (meaning the token is invalid or expired), it clears the stored auth data
 * and redirects the user to the login page.
 * Login and register pages are excluded from this redirect to avoid loops.
 */
api.interceptors.response.use(
  (response) => response, // Pass successful responses through unchanged
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect if already on a public page (login/register)
      const publicPaths = ['/login', '/register'];
      if (!publicPaths.includes(window.location.pathname)) {
        localStorage.removeItem('token');  // Clear invalid token
        localStorage.removeItem('user');   // Clear cached user data
        window.location.href = '/login';   // Redirect to login page
      }
    }
    return Promise.reject(error);
  }
);

export default api;
