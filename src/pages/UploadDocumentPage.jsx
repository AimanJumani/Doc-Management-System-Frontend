/**
 * Upload Document Page Component
 *
 * Provides a form for uploading a new document with metadata and a file.
 * Only admin and manager roles can access this page — employees are
 * redirected to the documents list.
 *
 * Form fields:
 * - Title (required):       Document display name
 * - Description (optional): Brief description of the document
 * - Category (required):    Select from predefined categories
 * - Department (required):  Select target department (auto-set for managers)
 * - Access Level (required): public | department | private
 * - File (required):        The actual file to upload
 *
 * File validation (client-side):
 * - Max size: 10 MB
 * - Allowed types: pdf, docx, xlsx, jpg, jpeg, png
 *
 * On successful upload, the user is redirected to the new document's
 * detail page after a brief success message.
 *
 * Route: /documents/upload
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const UploadDocumentPage = () => {
  const { user, hasAnyRole, hasRole } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);   // Category dropdown options
  const [departments, setDepartments] = useState([]); // Department dropdown options
  const [loading, setLoading] = useState(false);      // Form submission in-flight
  const [error, setError] = useState('');              // General error message
  const [success, setSuccess] = useState('');          // Success message after upload
  const [errors, setErrors] = useState({});            // Per-field validation errors

  // Form field values (metadata — the file is stored separately)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    department_id: '',
    access_level: 'public',   // Default access level
  });
  const [file, setFile] = useState(null); // Selected file object

  // Redirect non-admin/manager users; otherwise load form dropdown data
  useEffect(() => {
    if (!hasAnyRole(['admin', 'manager'])) {
      navigate('/documents');
      return;
    }
    fetchMasterData();
  }, []);

  /**
   * Fetch categories and departments for the form dropdowns.
   * For managers, auto-selects their own department (they can only
   * upload documents to their department).
   */
  const fetchMasterData = async () => {
    try {
      const [catRes, deptRes] = await Promise.all([
        api.get('/categories'),
        api.get('/departments'),
      ]);
      setCategories(catRes.data.data);
      setDepartments(deptRes.data.data);

      // Pre-select department for managers (not admins)
      if (hasRole('manager') && !hasRole('admin')) {
        setFormData((prev) => ({ ...prev, department_id: user.department_id.toString() }));
      }
    } catch (err) {
      setError('Failed to load form data.');
    }
  };

  /** Update form state when any text/select input changes. */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Handle file input change with client-side validation.
   * Checks file extension against the allow-list and enforces the 10 MB
   * size limit before accepting the file.
   */
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const maxSize = 10 * 1024 * 1024; // 10 MB in bytes
      const allowedTypes = ['pdf', 'docx', 'xlsx', 'jpg', 'jpeg', 'png'];
      const ext = selectedFile.name.split('.').pop().toLowerCase();

      if (!allowedTypes.includes(ext)) {
        setErrors({ file: [`File type .${ext} is not supported. Allowed: ${allowedTypes.join(', ')}`] });
        setFile(null);
        return;
      }

      if (selectedFile.size > maxSize) {
        setErrors({ file: ['File size exceeds 10MB limit.'] });
        setFile(null);
        return;
      }

      setErrors((prev) => ({ ...prev, file: undefined }));
      setFile(selectedFile);
    }
  };

  /**
   * Submit the upload form via POST /api/v1/documents.
   * Uses FormData to send multipart/form-data (required for file uploads).
   * On success, navigates to the newly created document's detail page.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setErrors({});
    setLoading(true);

    // Build a FormData object for multipart upload
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category_id', formData.category_id);
    data.append('department_id', formData.department_id);
    data.append('access_level', formData.access_level);
    if (file) data.append('file', file);

    try {
      const response = await api.post('/documents', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Document uploaded successfully!');
      setTimeout(() => navigate(`/documents/${response.data.data.id}`), 1500);
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setError(err.response?.data?.message || 'Upload failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Upload Document</h1>
        <p className="mt-1 text-sm text-gray-500">Fill in the details and select a file to upload.</p>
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
              placeholder="Enter document title"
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
              placeholder="Optional description"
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

          <div>
            <label className="block text-sm font-medium text-gray-700">File *</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-indigo-400 transition-colors">
              <div className="space-y-1 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="flex text-sm text-gray-600">
                  <label className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none">
                    <span>Upload a file</span>
                    <input type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png" />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PDF, DOCX, XLSX, JPG, PNG up to 10MB</p>
                {file && (
                  <p className="text-sm text-indigo-600 font-medium">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</p>
                )}
              </div>
            </div>
            {errors.file && <p className="mt-1 text-xs text-red-600">{errors.file[0]}</p>}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !file}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadDocumentPage;
