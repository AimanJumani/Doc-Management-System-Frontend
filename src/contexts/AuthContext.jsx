/**
 * Authentication Context (AuthContext)
 *
 * Provides global authentication state and functions to the entire React application.
 * This context manages the user's login session, including:
 *
 * State:
 * - user:    The currently authenticated user object (null if not logged in)
 * - token:   The Sanctum API token stored in localStorage
 * - loading: Whether the auth state is being initialized (checking token on app load)
 *
 * Functions:
 * - login(email, password):  Authenticates the user and stores the token
 * - register(data):          Creates a new account and auto-logs in
 * - logout():                Revokes the token and clears session data
 * - hasRole(role):           Checks if the user has a specific role (e.g., 'admin')
 * - hasAnyRole(roles):       Checks if the user has any of the given roles
 * - fetchUser():             Refreshes the user profile from the API
 *
 * On app initialization, if a token exists in localStorage, it automatically
 * validates it by fetching the user profile. If the token is invalid, it's cleared.
 *
 * Usage: const { user, login, logout, hasRole } = useAuth();
 */

import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

// Create the authentication context with null default value
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 *
 * Wraps the application and provides authentication state to all child components.
 * Must be placed near the root of the component tree (in App.jsx).
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);                          // Current user object
  const [token, setToken] = useState(localStorage.getItem('token')); // Auth token from localStorage
  const [loading, setLoading] = useState(true);                     // Loading state during initialization

  // On component mount, validate existing token by fetching user profile
  useEffect(() => {
    if (token) {
      fetchUser();  // Token exists - verify it's still valid
    } else {
      setLoading(false);  // No token - user is not logged in
    }
  }, []);

  /**
   * Fetch the current user's profile from the API.
   * Used on app initialization and after login/register to load user data.
   * If the token is invalid (401 error), clears the auth state.
   */
  const fetchUser = async () => {
    try {
      const response = await api.get('/user');
      setUser(response.data.user);
    } catch (error) {
      // Token is invalid or expired - clear everything
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log in with email and password.
   * Stores the returned token in localStorage and updates the auth state.
   *
   * @param {string} email    - User's email address
   * @param {string} password - User's password
   * @returns {object} API response data (contains user and token)
   * @throws Will throw if credentials are invalid
   */
  const login = async (email, password) => {
    const response = await api.post('/login', { email, password });
    const { token: newToken, user: newUser } = response.data;
    localStorage.setItem('token', newToken);  // Persist token across page refreshes
    setToken(newToken);
    setUser(newUser);
    return response.data;
  };

  /**
   * Register a new user account.
   * Automatically logs the user in after successful registration.
   *
   * @param {object} data - Registration data: { name, email, password, password_confirmation, department_id }
   * @returns {object} API response data (contains user and token)
   * @throws Will throw if validation fails
   */
  const register = async (data) => {
    const response = await api.post('/register', data);
    const { token: newToken, user: newUser } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
    return response.data;
  };

  /**
   * Log out the current user.
   * Calls the API to revoke the token, then clears local auth state.
   * Errors during logout are silently ignored (token may already be invalid).
   */
  const logout = async () => {
    try {
      await api.post('/logout');  // Revoke token on the server
    } catch (error) {
      // Ignore errors on logout (token may already be expired)
    } finally {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  };

  /**
   * Check if the current user has a specific role.
   * @param {string} role - Role name to check (e.g., 'admin', 'manager', 'employee')
   * @returns {boolean}
   */
  const hasRole = (role) => {
    return user?.roles?.includes(role) || false;
  };

  /**
   * Check if the current user has any of the specified roles.
   * @param {string[]} roles - Array of role names to check
   * @returns {boolean}
   */
  const hasAnyRole = (roles) => {
    return roles.some((role) => user?.roles?.includes(role));
  };

  // Context value object - all state and functions available to consumers
  const value = {
    user,          // Current user object (or null)
    token,         // Current auth token (or null)
    loading,       // Whether auth is still initializing
    login,         // Login function
    register,      // Register function
    logout,        // Logout function
    hasRole,       // Single role check
    hasAnyRole,    // Multiple role check
    fetchUser,     // Refresh user data
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * useAuth Hook
 *
 * Custom hook to access the authentication context from any component.
 * Must be used within an AuthProvider. Throws an error if used outside.
 *
 * @returns {object} Auth context value with user, token, login, logout, etc.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
