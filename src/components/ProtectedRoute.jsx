/**
 * ProtectedRoute Component
 *
 * A route guard that prevents unauthenticated users from accessing protected pages.
 * Used in App.jsx to wrap all routes that require a logged-in user.
 *
 * Behavior:
 * 1. While loading (checking auth status): Shows a spinner
 * 2. If not authenticated (no user): Redirects to /login
 * 3. If authenticated but wrong role (optional `roles` prop): Redirects to /dashboard
 * 4. If authenticated and authorized: Renders the child components
 *
 * @param {ReactNode} children - The protected content to render
 * @param {string[]}  roles    - Optional array of required roles (e.g., ['admin', 'manager'])
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, hasAnyRole } = useAuth();

  // Show loading spinner while checking authentication status
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to dashboard if user doesn't have the required role
  if (roles && !hasAnyRole(roles)) {
    return <Navigate to="/dashboard" replace />;
  }

  // User is authenticated and authorized - render the protected content
  return children;
};

export default ProtectedRoute;
