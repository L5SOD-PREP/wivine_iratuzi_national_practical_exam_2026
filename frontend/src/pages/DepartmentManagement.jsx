// =============================================
// Department Management Page
// Full CRUD operations
// =============================================

import React, { useState, useEffect } from 'react';
import { departmentAPI } from '../services/api';
import { Loader, AlertCircle, Plus, Building2, Pencil, Trash2 } from 'lucide-react';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ DepartmentName: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await departmentAPI.getAll();
      setDepartments(res.data.data || []);
    } catch (error) {
      setError('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingDept(null);
    setFormData({ DepartmentName: '' });
    setValidationErrors({});
    setShowModal(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({ DepartmentName: dept.DepartmentName });
    setValidationErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await departmentAPI.update(editingDept.DepartmentID, formData);
      } else {
        await departmentAPI.create(formData);
      }
      setShowModal(false);
      fetchDepartments();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await departmentAPI.delete(id);
      fetchDepartments();
    } catch (error) {
      setError('Failed to delete department');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <Loader size={20} className="spin" />
          <p>Loading departments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2>Department Management</h2>
          <p>Manage departments ({departments.length})</p>
        </div>
        <button className="btn btn--primary" onClick={openCreateModal}>
          <Plus size={16} /> Add Department
        </button>
      </div>

      {error && (
        <div className="alert alert--error">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError('')}>&times;</button>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Department Name</th>
              <th>Employees</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty-state">
                  <Building2 size={36} />
                  <p>No departments found</p>
                </td>
              </tr>
            ) : (
              departments.map((dept) => (
                <tr key={dept.DepartmentID}>
                  <td>{dept.DepartmentID}</td>
                  <td><strong>{dept.DepartmentName}</strong></td>
                  <td>
                    <span className="count-badge">{dept.EmployeeCount || 0} employees</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon btn-icon--edit" onClick={() => openEditModal(dept)} title="Edit">
                        <Pencil size={14} />
                      </button>
                      <button className="btn-icon btn-icon--delete" onClick={() => handleDelete(dept.DepartmentID)} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h3>{editingDept ? 'Edit Department' : 'Add Department'}</h3>
              <button className="modal__close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const errors = {};
              const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/;
              if (!formData.DepartmentName.trim()) {
                errors.DepartmentName = 'Department name is required';
              } else if (formData.DepartmentName.trim().length < 2) {
                errors.DepartmentName = 'Name must be at least 2 characters';
              } else if (!nameRegex.test(formData.DepartmentName.trim())) {
                errors.DepartmentName = 'Department name must contain only letters';
              }
              setValidationErrors(errors);
              if (Object.keys(errors).length > 0) return;
              handleSubmit(e);
            }} className="modal__body">
              <div className="form-group">
                <label>Department Name *</label>
                <input
                  type="text"
                  value={formData.DepartmentName}
                  onChange={(e) => { setFormData({ DepartmentName: e.target.value }); setValidationErrors({}); }}
                  placeholder="Enter department name"
                  autoFocus
                  style={validationErrors.DepartmentName ? { borderColor: 'var(--danger)' } : {}}
                />
                {validationErrors.DepartmentName && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.DepartmentName}</small>
                )}
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary">
                  {editingDept ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentManagement;
