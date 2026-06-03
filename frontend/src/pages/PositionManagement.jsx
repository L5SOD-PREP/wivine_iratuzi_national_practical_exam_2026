// =============================================
// Position Management Page
// Full CRUD operations
// =============================================

import React, { useState, useEffect } from 'react';
import { positionAPI } from '../services/api';
import { Loader, AlertCircle, Plus, Briefcase, Pencil, Trash2 } from 'lucide-react';

const PositionManagement = () => {
  const [positions, setPositions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPos, setEditingPos] = useState(null);
  const [formData, setFormData] = useState({ PosName: '', RequiredQualification: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      const res = await positionAPI.getAll();
      setPositions(res.data.data || []);
    } catch (error) {
      setError('Failed to load positions');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPos(null);
    setFormData({ PosName: '', RequiredQualification: '' });
    setValidationErrors({});
    setShowModal(true);
  };

  const openEditModal = (pos) => {
    setEditingPos(pos);
    setFormData({ PosName: pos.PosName, RequiredQualification: pos.RequiredQualification || '' });
    setValidationErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPos) {
        await positionAPI.update(editingPos.PositionID, formData);
      } else {
        await positionAPI.create(formData);
      }
      setShowModal(false);
      fetchPositions();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this position?')) return;
    try {
      await positionAPI.delete(id);
      fetchPositions();
    } catch (error) {
      setError('Failed to delete position');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <Loader size={20} className="spin" />
          <p>Loading positions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2>Position Management</h2>
          <p>Manage job positions ({positions.length})</p>
        </div>
        <button className="btn btn--primary" onClick={openCreateModal}>
          <Plus size={16} /> Add Position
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
              <th>Position Name</th>
              <th>Required Qualification</th>
              <th>Employees</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {positions.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-state">
                  <Briefcase size={36} />
                  <p>No positions found</p>
                </td>
              </tr>
            ) : (
              positions.map((pos) => (
                <tr key={pos.PositionID}>
                  <td>{pos.PositionID}</td>
                  <td><strong>{pos.PosName}</strong></td>
                  <td>{pos.RequiredQualification || '-'}</td>
                  <td>
                    <span className="count-badge">{pos.EmployeeCount || 0} employees</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon btn-icon--edit" onClick={() => openEditModal(pos)} title="Edit">
                        <Pencil size={14} />
                      </button>
                      <button className="btn-icon btn-icon--delete" onClick={() => handleDelete(pos.PositionID)} title="Delete">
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
              <h3>{editingPos ? 'Edit Position' : 'Add Position'}</h3>
              <button className="modal__close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const errors = {};
              const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/;
              if (!formData.PosName.trim()) {
                errors.PosName = 'Position name is required';
              } else if (formData.PosName.trim().length < 2) {
                errors.PosName = 'Name must be at least 2 characters';
              } else if (!nameRegex.test(formData.PosName.trim())) {
                errors.PosName = 'Position name must contain only letters';
              }
              setValidationErrors(errors);
              if (Object.keys(errors).length > 0) return;
              handleSubmit(e);
            }} className="modal__body">
              <div className="form-group">
                <label>Position Name *</label>
                <input
                  type="text"
                  value={formData.PosName}
                  onChange={(e) => { setFormData({ ...formData, PosName: e.target.value }); setValidationErrors({}); }}
                  placeholder="Enter position name"
                  autoFocus
                  style={validationErrors.PosName ? { borderColor: 'var(--danger)' } : {}}
                />
                {validationErrors.PosName && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.PosName}</small>
                )}
              </div>
              <div className="form-group">
                <label>Required Qualification</label>
                <input
                  type="text"
                  value={formData.RequiredQualification}
                  onChange={(e) => setFormData({ ...formData, RequiredQualification: e.target.value })}
                  placeholder="e.g. BSc in Computer Science"
                />
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary">
                  {editingPos ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PositionManagement;
