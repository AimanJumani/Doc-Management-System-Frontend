/**
 * Edit Document Page Component
 *
 * Provides a form for editing document metadata (title, description,
 * category, department, and access level). The file itself cannot be
 * changed — only metadata fields are editable.
 *
 * Access control:
 * - Admin can edit any document
 * - Manager can edit only documents they uploaded
 * - Employees are redirected back to the document detail page
 *
 * On successful save, the user is redirected to the document detail page
 * after a brief success message.
 *
 * Route: /documents/:id/edit
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const EditDocumentPage = () => {
  const { id } = useParams();           // Document ID from the URL
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [categories, setCategories] = useState([]);   // Category dropdown options
  const [departments, setDepartments] = useState([]); // Department dropdown options
  const [loading, setLoading] = useState(true);       // Initial data loading state
  const [saving, setSaving] = useState(false);        // Form submission in-flight
  const [error, setError] = useState('');              // General error message
  const [success, setSuccess] = useState('');          // Success message after save
  const [errors, setErrors] = useState({});            // Per-field validation errors

  // Form fields — pre-populated from the existing document data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    department_id: '',
    access_level: '',
  });

  // Fetch document + dropdown data when the page loads
  useEffect(() => {
    fetchData();
  }, [id]);

  /**
   * Fetch the document, categories, and departments in parallel.
   * Also performs a client-side permission check: if the user doesn't
   * have edit rights, they're redirected to the detail view.
   */
  const fetchData = async () => {
    try {
      const [docRes, catRes, deptRes] = await Promise.all([
        api.get(`/documents/${id}`),
        api.get('/categories'),
        api.get('/departments'),
      ]);

      const doc = docRes.data.data;

      // Check permissions — redirect if the user can't edit
      const canEdit = hasRole('admin') || (hasRole('manager') && doc.uploaded_by === user?.id);
      if (!canEdit) {
        navigate(`/documents/${id}`);
        return;
      }

      // Pre-populate form fields with existing document data
      setFormData({
        title: doc.title,
        description: doc.description || '',
        category_id: doc.category_id.toString(),
        department_id: doc.department_id.toString(),
        access_level: doc.access_level,
      });
      setCategories(catRes.data.data);
      setDepartments(deptRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load document.');
    } finally {
      setLoading(false);
    }
  };

  /** Update form state when any input field changes. */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Submit the updated metadata via PATCH /api/v1/documents/:id.
   * On success, shows a brief message then navigates to the detail page.
   * On validation failure, displays per-field error messages.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setErrors({});
    setSaving(true);

    try {
      await api.patch(`/documents/${id}`, formData);
      setSuccess('Document updated successfully!');
      setTimeout(() => navigate(`/documents/${id}`), 1500);
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setError(err.response?.data?.message || 'Failed to update document.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link to={`/documents/${id}`} className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
        <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Document
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Document</h1>
        <p className="mt-1 text-sm text-gray-500">Update document metadata.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title *</label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title[0]}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description[0]}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Category *</label>
              <select
                name="category_id"
                required
                value={formData.category_id}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.title}</option>
                ))}
              </select>
              {errors.category_id && <p className="mt-1 text-xs text-red-600">{errors.category_id[0]}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Department *</label>
              <select
                name="department_id"
                required
                value={formData.department_id}
                onChange={handleChange}
                disabled={hasRole('manager') && !hasRole('admin')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-100"
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
              {errors.department_id && <p className="mt-1 text-xs text-red-600">{errors.department_id[0]}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Access Level *</label>
            <select
              name="access_level"
              required
              value={formData.access_level}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            >
              <option value="public">Public - Visible to all employees</option>
              <option value="department">Department - Visible to department members only</option>
              <option value="private">Private - Visible to admin and uploader only</option>
            </select>
            {errors.access_level && <p className="mt-1 text-xs text-red-600">{errors.access_level[0]}</p>}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(`/documents/${id}`)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDocumentPage;
