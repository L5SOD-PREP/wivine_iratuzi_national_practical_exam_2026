// =============================================
// Employee Management Page
// Full CRUD + Search functionality
// =============================================

import React, { useState, useEffect } from 'react';
import { employeeAPI, departmentAPI, positionAPI } from '../services/api';
import { Loader, AlertCircle, Plus, Search, X, UserX, Pencil, Trash2 } from 'lucide-react';

const statusColors = {
  'Active': 'status--active',
  'On Leave': 'status--on-leave',
  'Left': 'status--left',
  'Blacklisted': 'status--blacklisted',
  'Deceased': 'status--deceased',
  'On Mission': 'status--on-mission'
};

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    EmpFirstName: '',
    EmpLastName: '',
    EmpGender: 'Male',
    EmpDateOfBirth: '',
    EmpEmail: '',
    EmpTelephone: '',
    EmpAddress: '',
    EmpHireDate: '',
    EmpStatus: 'Active',
    DepartmentID: '',
    PositionID: ''
  });
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [empRes, deptRes, posRes] = await Promise.all([
        employeeAPI.getAll(),
        departmentAPI.getAll(),
        positionAPI.getAll()
      ]);
      setEmployees(empRes.data.data || []);
      setDepartments(deptRes.data.data || []);
      setPositions(posRes.data.data || []);
    } catch (error) {
      setError('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchData();
      return;
    }
    try {
      setLoading(true);
      const res = await employeeAPI.search(searchTerm);
      setEmployees(res.data.data || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingEmployee(null);
    setFormData({
      EmpFirstName: '', EmpLastName: '', EmpGender: 'Male',
      EmpDateOfBirth: '', EmpEmail: '', EmpTelephone: '',
      EmpAddress: '', EmpHireDate: '', EmpStatus: 'Active',
      DepartmentID: '', PositionID: ''
    });
    setValidationErrors({});
    setShowModal(true);
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      EmpFirstName: employee.EmpFirstName,
      EmpLastName: employee.EmpLastName,
      EmpGender: employee.EmpGender,
      EmpDateOfBirth: employee.EmpDateOfBirth?.split('T')[0] || '',
      EmpEmail: employee.EmpEmail,
      EmpTelephone: employee.EmpTelephone || '',
      EmpAddress: employee.EmpAddress || '',
      EmpHireDate: employee.EmpHireDate?.split('T')[0] || '',
      EmpStatus: employee.EmpStatus,
      DepartmentID: employee.DepartmentID || '',
      PositionID: employee.PositionID || ''
    });
    setValidationErrors({});
    setShowModal(true);
  };

  const validateEmployeeForm = () => {
    const errors = {};
    const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+]?[\d\s()-]{7,20}$/;

    if (!formData.EmpFirstName.trim()) {
      errors.EmpFirstName = 'First name is required';
    } else if (!nameRegex.test(formData.EmpFirstName.trim())) {
      errors.EmpFirstName = 'First name must contain only letters';
    }

    if (!formData.EmpLastName.trim()) {
      errors.EmpLastName = 'Last name is required';
    } else if (!nameRegex.test(formData.EmpLastName.trim())) {
      errors.EmpLastName = 'Last name must contain only letters';
    }

    if (!formData.EmpEmail.trim()) {
      errors.EmpEmail = 'Email is required';
    } else if (!emailRegex.test(formData.EmpEmail)) {
      errors.EmpEmail = 'Invalid email format';
    }

    if (!formData.EmpDateOfBirth) errors.EmpDateOfBirth = 'Date of birth is required';
    if (!formData.EmpHireDate) errors.EmpHireDate = 'Hire date is required';

    if (formData.EmpTelephone && !phoneRegex.test(formData.EmpTelephone)) {
      errors.EmpTelephone = 'Phone must contain only numbers, +, -, or spaces';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmployeeForm()) return;

    try {
      if (editingEmployee) {
        await employeeAPI.update(editingEmployee.EmpID, formData);
      } else {
        await employeeAPI.create(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await employeeAPI.delete(id);
      fetchData();
    } catch (error) {
      setError('Failed to delete employee');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: '' });
    }
  };

  if (loading && employees.length === 0) {
    return (
      <div className="page">
        <div className="loading">
          <Loader size={20} className="spin" />
          <p>Loading employees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2>Employee Management</h2>
          <p>Manage all employees ({employees.length})</p>
        </div>
        <button className="btn btn--primary" onClick={openCreateModal}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {error && (
        <div className="alert alert--error">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError('')}>&times;</button>
        </div>
      )}

      <div className="search-bar">
        <div className="search-input-wrapper">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button className="btn btn--secondary" onClick={handleSearch}>
          <Search size={16} /> Search
        </button>
        {searchTerm && (
          <button className="btn btn--ghost" onClick={() => { setSearchTerm(''); fetchData(); }}>
            <X size={16} /> Clear
          </button>
        )}
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Gender</th>
              <th>Telephone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-state">
                  <UserX size={36} />
                  <p>No employees found</p>
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.EmpID}>
                  <td>{emp.EmpID}</td>
                  <td>
                    <div className="user-cell">
                      <div className="user-cell__avatar">
                        {`${emp.EmpFirstName?.charAt(0)}${emp.EmpLastName?.charAt(0)}`}
                      </div>
                      <div>
                        <div className="user-cell__name">{emp.EmpFirstName} {emp.EmpLastName}</div>
                        <div className="user-cell__email">{emp.EmpEmail}</div>
                      </div>
                    </div>
                  </td>
                  <td>{emp.EmpGender}</td>
                  <td>{emp.EmpTelephone || '-'}</td>
                  <td>
                    <span className={`status-badge ${statusColors[emp.EmpStatus] || ''}`}>
                      {emp.EmpStatus}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon btn-icon--edit" onClick={() => openEditModal(emp)} title="Edit">
                        <Pencil size={14} />
                      </button>
                      <button className="btn-icon btn-icon--delete" onClick={() => handleDelete(emp.EmpID)} title="Delete">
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

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h3>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h3>
              <button className="modal__close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input type="text" name="EmpFirstName" value={formData.EmpFirstName} onChange={handleChange} style={validationErrors.EmpFirstName ? { borderColor: 'var(--danger)' } : {}} />
                  {validationErrors.EmpFirstName && <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{validationErrors.EmpFirstName}</small>}
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input type="text" name="EmpLastName" value={formData.EmpLastName} onChange={handleChange} style={validationErrors.EmpLastName ? { borderColor: 'var(--danger)' } : {}} />
                  {validationErrors.EmpLastName && <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{validationErrors.EmpLastName}</small>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Gender *</label>
                  <select name="EmpGender" value={formData.EmpGender} onChange={handleChange}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input type="date" name="EmpDateOfBirth" value={formData.EmpDateOfBirth} onChange={handleChange} style={validationErrors.EmpDateOfBirth ? { borderColor: 'var(--danger)' } : {}} />
                  {validationErrors.EmpDateOfBirth && <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{validationErrors.EmpDateOfBirth}</small>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" name="EmpEmail" value={formData.EmpEmail} onChange={handleChange} style={validationErrors.EmpEmail ? { borderColor: 'var(--danger)' } : {}} />
                  {validationErrors.EmpEmail && <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{validationErrors.EmpEmail}</small>}
                </div>
                <div className="form-group">
                  <label>Telephone</label>
                  <input type="tel" name="EmpTelephone" value={formData.EmpTelephone} onChange={handleChange} style={validationErrors.EmpTelephone ? { borderColor: 'var(--danger)' } : {}} />
                  {validationErrors.EmpTelephone && <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{validationErrors.EmpTelephone}</small>}
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input type="text" name="EmpAddress" value={formData.EmpAddress} onChange={handleChange} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Hire Date *</label>
                  <input type="date" name="EmpHireDate" value={formData.EmpHireDate} onChange={handleChange} style={validationErrors.EmpHireDate ? { borderColor: 'var(--danger)' } : {}} />
                  {validationErrors.EmpHireDate && <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{validationErrors.EmpHireDate}</small>}
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="EmpStatus" value={formData.EmpStatus} onChange={handleChange}>
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Left">Left</option>
                    <option value="Blacklisted">Blacklisted</option>
                    <option value="Deceased">Deceased</option>
                    <option value="On Mission">On Mission</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <select name="DepartmentID" value={formData.DepartmentID} onChange={handleChange}>
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept.DepartmentID} value={dept.DepartmentID}>{dept.DepartmentName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Position</label>
                  <select name="PositionID" value={formData.PositionID} onChange={handleChange}>
                    <option value="">Select Position</option>
                    {positions.map(pos => (
                      <option key={pos.PositionID} value={pos.PositionID}>{pos.PosName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary">
                  {editingEmployee ? 'Update Employee' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
