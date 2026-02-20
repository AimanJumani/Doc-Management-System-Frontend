/**
 * Document Details Page Component
 *
 * Displays the full details (metadata) for a single document, along with
 * action buttons for downloading, editing, and deleting.
 *
 * Sections displayed:
 * - Document header:  Title, description, and action buttons
 * - Info grid:        Category, department, access level, file details,
 *                     upload date, uploader name, and download count
 * - Delete modal:     Confirmation dialog before permanent deletion
 *
 * Permission rules:
 * - Download: any user who can view the document
 * - Edit/Delete: admin (any doc) or manager (own docs only)
 *
 * Route: /documents/:id
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const DocumentDetailsPage = () => {
  const { id } = useParams();           // Document ID from the URL
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [document, setDocument] = useState(null);          // Document data object
  const [loading, setLoading] = useState(true);            // Initial loading state
  const [error, setError] = useState('');                  // Error message string
  const [showDeleteModal, setShowDeleteModal] = useState(false); // Delete confirmation visibility
  const [deleting, setDeleting] = useState(false);         // Delete request in-flight

  // Fetch document when the ID changes (e.g., navigating directly via URL)
  useEffect(() => {
    fetchDocument();
  }, [id]);

  /**
   * Fetch a single document's details from GET /api/v1/documents/:id.
   * The backend includes related category, department, and uploader data.
   */
  const fetchDocument = async () => {
    try {
      const response = await api.get(`/documents/${id}`);
      setDocument(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load document.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Download the document file.
   * Uses Axios with responseType 'blob' to receive binary data, then creates
   * a temporary <a> element to trigger the browser's native file download.
   * After download completes, re-fetches the document to update the download count.
   */
  const handleDownload = async () => {
    try {
      const response = await api.get(`/documents/${id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = url;
      link.setAttribute('download', document.file_name);
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Refresh to update download count
      fetchDocument();
    } catch (err) {
      setError('Download failed.');
    }
  };

  /**
   * Delete the document via DELETE /api/v1/documents/:id.
   * On success, navigates back to the documents list.
   */
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/documents/${id}`);
      navigate('/documents');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  /**
   * Check if the current user can edit this document.
   * Admin can edit any document; manager can edit only their own uploads.
   */
  const canEdit = () => {
    if (!document) return false;
    if (hasRole('admin')) return true;
    if (hasRole('manager') && document.uploaded_by === user?.id) return true;
    return false;
  };

  /** Delete permission mirrors edit permission. */
  const canDelete = () => canEdit();

  /** Format file size in bytes to a human-readable string (B, KB, MB). */
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  /** Format a date string to long format with time (e.g., "February 14, 2026, 05:30 PM"). */
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error && !document) {
    return (
      <div className="text-center py-20">
        <div className="text-red-600 mb-4">{error}</div>
        <Link to="/documents" className="text-indigo-600 hover:text-indigo-500">← Back to Documents</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back Link */}
      <Link to="/documents" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
        <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Documents
      </Link>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{document?.title}</h1>
              {document?.description && (
                <p className="mt-2 text-sm text-gray-600">{document.description}</p>
              )}
            </div>
            <div className="mt-4 sm:mt-0 sm:ml-4 flex space-x-2">
              <button
                onClick={handleDownload}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download
              </button>
              {canEdit() && (
                <Link
                  to={`/documents/${id}/edit`}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Edit
                </Link>
              )}
              {canDelete() && (
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="p-6">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Document Information</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <div>
              <dt className="text-xs font-medium text-gray-500">File Name</dt>
              <dd className="mt-1 text-sm text-gray-900">{document?.file_name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">File Type</dt>
              <dd className="mt-1">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 uppercase">
                  {document?.file_type}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">File Size</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatFileSize(document?.file_size)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Category</dt>
              <dd className="mt-1 text-sm text-gray-900">{document?.category?.title}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900">{document?.department?.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Access Level</dt>
              <dd className="mt-1">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  document?.access_level === 'public' ? 'bg-green-100 text-green-800' :
                  document?.access_level === 'department' ? 'bg-blue-100 text-blue-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {document?.access_level}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Uploaded By</dt>
              <dd className="mt-1 text-sm text-gray-900">{document?.uploader?.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Downloads</dt>
              <dd className="mt-1 text-sm text-gray-900">{document?.download_count}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Upload Date</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(document?.created_at)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Last Updated</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(document?.updated_at)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowDeleteModal(false)} />
            <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6 z-10">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 text-center">Delete Document</h3>
              <p className="mt-2 text-sm text-gray-500 text-center">
                Are you sure you want to delete "{document?.title}"? This action cannot be undone.
              </p>
              <div className="mt-6 flex space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentDetailsPage;
