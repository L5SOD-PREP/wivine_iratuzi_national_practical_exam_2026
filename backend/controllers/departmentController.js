// =============================================
// Department Controller
// Full CRUD operations
// =============================================

const db = require('../config/db');

/**
 * GET /api/departments
 * Get all departments
 */
const getAllDepartments = async (req, res) => {
  try {
    const [departments] = await db.query(
      `SELECT d.*, 
              (SELECT COUNT(*) FROM Employee e WHERE e.DepartmentID = d.DepartmentID) AS EmployeeCount
       FROM Department d
       ORDER BY d.DepartmentName`
    );
    res.json({ success: true, data: departments });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch departments' });
  }
};

/**
 * GET /api/departments/:id
 * Get department by ID
 */
const getDepartmentById = async (req, res) => {
  try {
    const [departments] = await db.query(
      `SELECT d.*,
              (SELECT COUNT(*) FROM Employee e WHERE e.DepartmentID = d.DepartmentID) AS EmployeeCount
       FROM Department d
       WHERE d.DepartmentID = ?`,
      [req.params.id]
    );

    if (departments.length === 0) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.json({ success: true, data: departments[0] });
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch department' });
  }
};

/**
 * POST /api/departments
 * Create a new department
 */
const createDepartment = async (req, res) => {
  try {
    const { DepartmentName } = req.body;

    if (!DepartmentName) {
      return res.status(400).json({ success: false, message: 'Department name is required' });
    }

    const [result] = await db.query('INSERT INTO Department (DepartmentName) VALUES (?)', [DepartmentName]);

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { DepartmentID: result.insertId }
    });
  } catch (error) {
    console.error('Create department error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Department name already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to create department' });
  }
};

/**
 * PUT /api/departments/:id
 * Update a department
 */
const updateDepartment = async (req, res) => {
  try {
    const { DepartmentName } = req.body;

    if (!DepartmentName) {
      return res.status(400).json({ success: false, message: 'Department name is required' });
    }

    const [result] = await db.query('UPDATE Department SET DepartmentName = ? WHERE DepartmentID = ?', [DepartmentName, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.json({ success: true, message: 'Department updated successfully' });
  } catch (error) {
    console.error('Update department error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Department name already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to update department' });
  }
};

/**
 * DELETE /api/departments/:id
 * Delete a department
 */
const deleteDepartment = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Department WHERE DepartmentID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete department' });
  }
};

module.exports = { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment };
