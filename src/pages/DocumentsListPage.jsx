/**
 * Documents List Page Component
 *
 * The main document browsing page where users can search, filter, sort, and
 * paginate through all documents they have access to.
 *
 * Features:
 * - Search:      Full-text search by document title or description
 * - Filters:     Filter by category, department, and access level
 * - Sorting:     Sort by date, title, file size, or download count
 * - Pagination:  Navigate through pages of results
 * - Upload link: "Upload Document" button (visible to admin/manager only)
 *
 * The document list is role-filtered by the backend API:
 * - Admin sees ALL documents
 * - Manager sees public + own department documents
 * - Employee sees public + department-level docs in their department
 *
 * Filter state is managed via the `filters` object which maps directly
 * to query parameters sent to the GET /api/v1/documents endpoint.
 */

import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const DocumentsListPage = () => {
  const { hasAnyRole } = useAuth();
  const [documents, setDocuments] = useState([]);    // Current page of documents
  const [categories, setCategories] = useState([]);   // Category options for filter dropdown
  const [departments, setDepartments] = useState([]); // Department options for filter dropdown
  const [loading, setLoading] = useState(true);       // Table loading state
  const [meta, setMeta] = useState({});               // Pagination metadata (current_page, last_page, total)

  // Filter and sort state - sent as query parameters to the API
  const [filters, setFilters] = useState({
    search: '',          // Search query text
    category_id: '',     // Filter by category ID
    department_id: '',   // Filter by department ID
    access_level: '',    // Filter by access level (public/department/private)
    sort_by: 'created_at', // Sort field
    sort_order: 'desc',    // Sort direction (asc/desc)
    page: 1,               // Current page number
  });

  /**
   * Fetch documents from the API with current filters applied.
   * Uses useCallback to memoize and re-fetch when filters change.
   */
  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      // Build query params from non-empty filter values
      const params = {};
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });
      const response = await api.get('/documents', { params });
      setDocuments(response.data.data);
      setMeta(response.data.meta);
    } catch (err) {
      console.error('Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  /**
   * Fetch categories and departments for the filter dropdowns.
   * Called once on component mount.
   */
  const fetchMasterData = async () => {
    try {
      const [catRes, deptRes] = await Promise.all([
        api.get('/categories'),
        api.get('/departments'),
      ]);
      setCategories(catRes.data.data);
      setDepartments(deptRes.data.data);
    } catch (err) {
      console.error('Failed to fetch master data');
    }
  };

  // Load filter dropdown options on mount
  useEffect(() => {
    fetchMasterData();
  }, []);

  // Re-fetch documents whenever filters change
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  /**
   * Update a single filter value and reset to page 1.
   * Resetting to page 1 ensures the user sees results from the beginning.
   */
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  /**
   * Reset all filters to their default values.
   */
  const clearFilters = () => {
    setFilters({
      search: '',
      category_id: '',
      department_id: '',
      access_level: '',
      sort_by: 'created_at',
      sort_order: 'desc',
      page: 1,
    });
  };

  /**
   * Format file size in bytes to a human-readable string (B, KB, MB).
   */
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  /**
   * Format a date string to a readable format (e.g., "Feb 14, 2026").
   */
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  // Check if any filters are actively applied (for showing "Clear filters" button)
  const hasActiveFilters = filters.search || filters.category_id || filters.department_id || filters.access_level;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="mt-1 text-sm text-gray-500">
            Showing {meta.total || 0} document{meta.total !== 1 ? 's' : ''}
          </p>
        </div>
        {hasAnyRole(['admin', 'manager']) && (
          <Link
            to="/documents/upload"
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Upload Document
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search by title or description..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
            <select
              value={filters.category_id}
              onChange={(e) => handleFilterChange('category_id', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.title}</option>
              ))}
            </select>
          </div>

          {/* Department Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Department</label>
            <select
              value={filters.department_id}
              onChange={(e) => handleFilterChange('department_id', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Sort By</label>
            <select
              value={`${filters.sort_by}-${filters.sort_order}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                setFilters((prev) => ({ ...prev, sort_by: sortBy, sort_order: sortOrder }));
              }}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="title-asc">Title A-Z</option>
              <option value="title-desc">Title Z-A</option>
              <option value="file_size-desc">Largest First</option>
              <option value="file_size-asc">Smallest First</option>
              <option value="download_count-desc">Most Downloads</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex items-center">
            <button
              onClick={clearFilters}
              className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : documents.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Department</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Size</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Access</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Uploaded</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/documents/${doc.id}`} className="block">
                          <p className="text-sm font-medium text-indigo-600 hover:text-indigo-500">{doc.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">
                            by {doc.uploader?.name || 'Unknown'}
                          </p>
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell">{doc.category?.title}</td>
                      <td className="px-6 py-4 text-sm text-gray-500 hidden lg:table-cell">{doc.department?.name}</td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 uppercase">
                          {doc.file_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 hidden lg:table-cell">{formatFileSize(doc.file_size)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          doc.access_level === 'public' ? 'bg-green-100 text-green-800' :
                          doc.access_level === 'department' ? 'bg-blue-100 text-blue-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {doc.access_level}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell">{formatDate(doc.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Page {meta.current_page} of {meta.last_page}
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
                    disabled={meta.current_page === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                    disabled={meta.current_page === meta.last_page}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No documents found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {hasActiveFilters ? 'Try adjusting your filters.' : 'Get started by uploading a document.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 text-sm text-indigo-600 hover:text-indigo-500 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsListPage;
