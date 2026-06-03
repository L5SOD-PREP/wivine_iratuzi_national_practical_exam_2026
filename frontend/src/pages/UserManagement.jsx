// =============================================
// User Management Page
// Full CRUD operations
// =============================================

import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { Loader, AlertCircle, Plus, UserX, User, Pencil, Trash2, ShieldQuestion } from 'lucide-react';

const SECURITY_QUESTIONS = [
  'What is your favorite color?',
  'What is your mother\'s maiden name?',
  'What was the name of your first pet?',
  'What city were you born in?',
  'What is your favorite book?',
  'What is the name of your primary school?'
];

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [employeesWithoutAccounts, setEmployeesWithoutAccounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ UserName: '', Password: '', EmpID: '', SecurityQuestion: SECURITY_QUESTIONS[0], SecurityAnswer: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, employeesRes] = await Promise.all([
        userAPI.getAll(),
        userAPI.getEmployeesWithoutAccounts()
      ]);
      setUsers(usersRes.data.data || []);
      setEmployeesWithoutAccounts(employeesRes.data.data || []);
    } catch (error) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({ UserName: '', Password: '', EmpID: '', SecurityQuestion: SECURITY_QUESTIONS[0], SecurityAnswer: '' });
    setValidationErrors({});
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({ UserName: user.UserName, Password: '', EmpID: user.EmpID, SecurityQuestion: user.SecurityQuestion || SECURITY_QUESTIONS[0], SecurityAnswer: '' });
    setValidationErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    const usernameRegex = /^[A-Za-z0-9_]+$/;

    if (!formData.UserName.trim()) {
      errors.UserName = 'Username is required';
    } else if (formData.UserName.length < 3) {
      errors.UserName = 'Username must be at least 3 characters';
    } else if (!usernameRegex.test(formData.UserName)) {
      errors.UserName = 'Username can only contain letters, numbers, and underscores';
    }

    if (!editingUser && !formData.Password) errors.Password = 'Password is required';
    else if (!editingUser && formData.Password.length < 4) errors.Password = 'Password must be at least 4 characters';
    if (!formData.EmpID) errors.EmpID = 'Employee is required';
    if (!editingUser && !formData.SecurityAnswer) errors.SecurityAnswer = 'Security answer is required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (editingUser) {
        const payload = { UserName: formData.UserName, EmpID: formData.EmpID };
        if (formData.Password) payload.Password = formData.Password;
        if (formData.SecurityAnswer) {
          payload.SecurityQuestion = formData.SecurityQuestion;
          payload.SecurityAnswer = formData.SecurityAnswer;
        }
        await userAPI.update(editingUser.UserID, payload);
      } else {
        await userAPI.create(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await userAPI.delete(id);
      fetchData();
    } catch (error) {
      setError('Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <Loader size={20} className="spin" />
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2>User Management</h2>
          <p>Manage system users ({users.length})</p>
        </div>
        <button className="btn btn--primary" onClick={openCreateModal}>
          <Plus size={16} /> Add User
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
              <th>Username</th>
              <th>Employee</th>
              <th>Email</th>
              <th>Security Question</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-state">
                  <UserX size={36} />
                  <p>No users found</p>
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.UserID}>
                  <td>{user.UserID}</td>
                  <td>
                    <strong><User size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> {user.UserName}</strong>
                  </td>
                  <td>{user.EmpFirstName} {user.EmpLastName}</td>
                  <td>{user.EmpEmail}</td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--gray-500)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.SecurityQuestion || '—'}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon btn-icon--edit" onClick={() => openEditModal(user)} title="Edit">
                        <Pencil size={14} />
                      </button>
                      <button className="btn-icon btn-icon--delete" onClick={() => handleDelete(user.UserID)} title="Delete">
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
              <h3>{editingUser ? 'Edit User' : 'Add User'}</h3>
              <button className="modal__close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  value={formData.UserName}
                  onChange={(e) => setFormData({ ...formData, UserName: e.target.value })}
                  placeholder="Enter username"
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Password {editingUser ? '(leave blank to keep current)' : '*'}</label>
                <input
                  type="password"
                  value={formData.Password}
                  onChange={(e) => { setFormData({ ...formData, Password: e.target.value }); setValidationErrors({ ...validationErrors, Password: '' }); }}
                  placeholder={editingUser ? 'Leave blank to keep current' : 'Enter password (min 4 chars)'}
                  style={validationErrors.Password ? { borderColor: 'var(--danger)' } : {}}
                />
                {validationErrors.Password && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.Password}</small>
                )}
              </div>
              <div className="form-group">
                <label>Employee *</label>
                {editingUser ? (
                  <p className="form-help">{editingUser.EmpFirstName} {editingUser.EmpLastName}</p>
                ) : (
                  <select
                    value={formData.EmpID}
                    onChange={(e) => { setFormData({ ...formData, EmpID: e.target.value }); setValidationErrors({ ...validationErrors, EmpID: '' }); }}
                    style={validationErrors.EmpID ? { borderColor: 'var(--danger)' } : {}}
                  >
                    <option value="">Select Employee</option>
                    {employeesWithoutAccounts.map(emp => (
                      <option key={emp.EmpID} value={emp.EmpID}>
                        {emp.EmpFirstName} {emp.EmpLastName} - {emp.EmpEmail}
                      </option>
                    ))}
                  </select>
                )}
                {validationErrors.EmpID && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.EmpID}</small>
                )}
              </div>
              {/* Security Question Section */}
              <div className="form-group" style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--gray-100)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                  <ShieldQuestion size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-700)' }}>Password Recovery</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Security Question {!editingUser ? '*' : ''}</label>
                    <select
                      value={formData.SecurityQuestion}
                      onChange={(e) => setFormData({ ...formData, SecurityQuestion: e.target.value })}
                    >
                      {SECURITY_QUESTIONS.map((q, i) => (
                        <option key={i} value={q}>{q}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Answer {!editingUser ? '*' : '(leave blank to keep)'}</label>
                    <input
                      type="text"
                      value={formData.SecurityAnswer}
                      onChange={(e) => { setFormData({ ...formData, SecurityAnswer: e.target.value }); setValidationErrors({ ...validationErrors, SecurityAnswer: '' }); }}
                      placeholder={editingUser ? 'Leave blank to keep current' : 'Enter answer'}
                      style={validationErrors.SecurityAnswer ? { borderColor: 'var(--danger)' } : {}}
                    />
                    {validationErrors.SecurityAnswer && (
                      <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.SecurityAnswer}</small>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary">
                  {editingUser ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
