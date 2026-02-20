/**
 * Dashboard Page Component
 *
 * The main landing page after login. Displays a summary overview of the system
 * including document statistics and recently uploaded documents.
 *
 * Sections:
 * 1. Welcome Banner    - Greeting with user name and role badge
 * 2. Statistics Cards  - Three cards showing document counts:
 *    - Total Documents:      All documents the user has access to
 *    - Department Documents: Documents in the user's department
 *    - My Uploads:           Documents uploaded by the current user
 * 3. Quick Actions     - Shortcut buttons (Browse Documents, Upload Document)
 *    Note: The "Upload Document" button only appears for admin/manager roles
 * 4. Recent Documents  - Table of the 5 most recently uploaded documents
 *
 * All statistics are role-filtered by the backend API:
 * - Admin sees counts for ALL documents
 * - Manager sees public + own department documents
 * - Employee sees only public and their department's docs
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const DashboardPage = () => {
  const { user, hasRole, hasAnyRole } = useAuth();
  const [stats, setStats] = useState(null);        // Document count statistics
  const [recentDocs, setRecentDocs] = useState([]); // 5 most recent documents
  const [loading, setLoading] = useState(true);     // Page loading state

  // Fetch dashboard data when the component mounts
  useEffect(() => {
    fetchDashboard();
  }, []);

  /**
   * Fetch dashboard statistics and recent documents from the API.
   * The backend filters results based on the user's role and department.
   */
  const fetchDashboard = async () => {
    try {
      const response = await api.get('/dashboard');
      setStats(response.data.stats);
      setRecentDocs(response.data.recent_documents);
    } catch (err) {
      console.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get role badge display configuration.
   * Returns text, color classes, and emoji icon based on user's role.
   */
  const getRoleBadge = () => {
    if (hasRole('admin')) return { text: 'Administrator', color: 'bg-red-100 text-red-800', icon: '🛡️' };
    if (hasRole('manager')) return { text: 'Manager', color: 'bg-blue-100 text-blue-800', icon: '👔' };
    return { text: 'Employee', color: 'bg-green-100 text-green-800', icon: '👤' };
  };

  const roleBadge = getRoleBadge();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Here's what's happening with your documents today.
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${roleBadge.color}`}>
              {roleBadge.icon} {roleBadge.text}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-indigo-100 rounded-xl">
              <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Documents</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.total_documents || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-xl">
              <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Department Docs</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.department_documents || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-xl">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">My Uploads</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.my_uploads || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/documents"
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Browse Documents
          </Link>
          {hasAnyRole(['admin', 'manager']) && (
            <Link
              to="/documents/upload"
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Upload Document
            </Link>
          )}
        </div>
      </div>

      {/* Recent Documents */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Documents</h2>
          <Link to="/documents" className="text-sm text-indigo-600 hover:text-indigo-500">
            View all →
          </Link>
        </div>
        {recentDocs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link to={`/documents/${doc.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                        {doc.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell">{doc.category?.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{doc.department?.name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        doc.access_level === 'public' ? 'bg-green-100 text-green-800' :
                        doc.access_level === 'department' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {doc.access_level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-2">No documents found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
