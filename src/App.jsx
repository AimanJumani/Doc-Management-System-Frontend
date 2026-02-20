/**
 * App Component - Root Application Router
 *
 * This is the main application component that defines all routes and the overall
 * page structure. It wraps the entire app with:
 * - BrowserRouter: Enables client-side routing (URL-based navigation)
 * - AuthProvider: Provides authentication context (user, token, login/logout) to all components
 *
 * Route Structure:
 * PUBLIC ROUTES (accessible without login):
 *   /login     -> LoginPage      - User sign-in form
 *   /register  -> RegisterPage   - New user registration form
 *
 * PROTECTED ROUTES (require authentication, wrapped in Layout with Navbar):
 *   /dashboard          -> DashboardPage       - Stats overview and recent documents
 *   /documents           -> DocumentsListPage   - Browse/search/filter all documents
 *   /documents/upload    -> UploadDocumentPage  - Upload new document (admin/manager only)
 *   /documents/:id       -> DocumentDetailsPage - View document details and download
 *   /documents/:id/edit  -> EditDocumentPage    - Edit document metadata (admin/manager only)
 *
 * Any unmatched route redirects to /login.
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DocumentsListPage from './pages/DocumentsListPage';
import UploadDocumentPage from './pages/UploadDocumentPage';
import DocumentDetailsPage from './pages/DocumentDetailsPage';
import EditDocumentPage from './pages/EditDocumentPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes - accessible without authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes - require authentication, wrapped in Layout (Navbar + content area) */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/documents" element={<DocumentsListPage />} />
            <Route path="/documents/upload" element={<UploadDocumentPage />} />
            <Route path="/documents/:id" element={<DocumentDetailsPage />} />
            <Route path="/documents/:id/edit" element={<EditDocumentPage />} />
          </Route>

          {/* Default redirect - any unknown route goes to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
