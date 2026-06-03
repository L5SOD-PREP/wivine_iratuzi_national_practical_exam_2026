// =============================================
// Employee Controller
// Full CRUD + Search operations
// =============================================

const db = require('../config/db');

/**
 * GET /api/employees
 * Get all employees with department and position info
 */
const getAllEmployees = async (req, res) => {
  try {
    const [employees] = await db.query(
      `SELECT e.*, d.DepartmentName, p.PosName
       FROM Employee e
       LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
       LEFT JOIN Position p ON e.PositionID = p.PositionID
       ORDER BY e.EmpID DESC`
    );
    res.json({ success: true, data: employees });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch employees' });
  }
};

/**
 * GET /api/employees/:id
 * Get employee by ID
 */
const getEmployeeById = async (req, res) => {
  try {
    const [employees] = await db.query(
      `SELECT e.*, d.DepartmentName, p.PosName
       FROM Employee e
       LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
       LEFT JOIN Position p ON e.PositionID = p.PositionID
       WHERE e.EmpID = ?`,
      [req.params.id]
    );

    if (employees.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, data: employees[0] });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch employee' });
  }
};

/**
 * POST /api/employees
 * Create a new employee
 */
const createEmployee = async (req, res) => {
  try {
    const {
      EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth,
      EmpEmail, EmpTelephone, EmpAddress, EmpHireDate,
      EmpStatus, DepartmentID, PositionID
    } = req.body;

    // Validate required fields
    if (!EmpFirstName || !EmpLastName || !EmpGender || !EmpDateOfBirth || !EmpEmail || !EmpHireDate) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: First Name, Last Name, Gender, Date of Birth, Email, Hire Date'
      });
    }

    const [result] = await db.query(
      `INSERT INTO Employee 
       (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone || null, EmpAddress || null, EmpHireDate, EmpStatus || 'Active', DepartmentID || null, PositionID || null]
    );

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: { EmpID: result.insertId }
    });
  } catch (error) {
    console.error('Create employee error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to create employee' });
  }
};

/**
 * PUT /api/employees/:id
 * Update an existing employee
 */
const updateEmployee = async (req, res) => {
  try {
    const {
      EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth,
      EmpEmail, EmpTelephone, EmpAddress, EmpHireDate,
      EmpStatus, DepartmentID, PositionID
    } = req.body;

    const [result] = await db.query(
      `UPDATE Employee SET
       EmpFirstName = ?, EmpLastName = ?, EmpGender = ?, EmpDateOfBirth = ?,
       EmpEmail = ?, EmpTelephone = ?, EmpAddress = ?, EmpHireDate = ?,
       EmpStatus = ?, DepartmentID = ?, PositionID = ?
       WHERE EmpID = ?`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone || null, EmpAddress || null, EmpHireDate, EmpStatus, DepartmentID || null, PositionID || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, message: 'Employee updated successfully' });
  } catch (error) {
    console.error('Update employee error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to update employee' });
  }
};

/**
 * DELETE /api/employees/:id
 * Delete an employee
 */
const deleteEmployee = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Employee WHERE EmpID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete employee' });
  }
};

/**
 * GET /api/employees/search?q=term
 * Search employees by name, email, or department
 */
const searchEmployees = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, message: 'Search term is required' });
    }

    const searchTerm = `%${q}%`;
    const [employees] = await db.query(
      `SELECT e.*, d.DepartmentName, p.PosName
       FROM Employee e
       LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
       LEFT JOIN Position p ON e.PositionID = p.PositionID
       WHERE e.EmpFirstName LIKE ? OR e.EmpLastName LIKE ? OR e.EmpEmail LIKE ? OR d.DepartmentName LIKE ?
       ORDER BY e.EmpID DESC`,
      [searchTerm, searchTerm, searchTerm, searchTerm]
    );

    res.json({ success: true, data: employees });
  } catch (error) {
    console.error('Search employees error:', error);
    res.status(500).json({ success: false, message: 'Failed to search employees' });
  }
};

/**
 * GET /api/employees/report/on-leave
 * Get employees on leave, grouped by department
 */
const getEmployeesOnLeave = async (req, res) => {
  try {
    const [employees] = await db.query(
      `SELECT e.EmpID, e.EmpFirstName, e.EmpLastName, e.EmpStatus,
              d.DepartmentName, p.PosName
       FROM Employee e
       LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
       LEFT JOIN Position p ON e.PositionID = p.PositionID
       WHERE e.EmpStatus = 'On Leave'
       ORDER BY d.DepartmentName, e.EmpFirstName`
    );

    // Group by department
    const grouped = employees.reduce((acc, emp) => {
      const dept = emp.DepartmentName || 'Unassigned';
      if (!acc[dept]) {
        acc[dept] = [];
      }
      acc[dept].push(emp);
      return acc;
    }, {});

    res.json({
      success: true,
      data: grouped,
      total: employees.length
    });
  } catch (error) {
    console.error('Report error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate report' });
  }
};

/**
 * GET /api/employees/report/all
 * Get all employees grouped by status with department and position info
 */
const getAllEmployeesReport = async (req, res) => {
  try {
    const [employees] = await db.query(
      `SELECT e.EmpID, e.EmpFirstName, e.EmpLastName, e.EmpGender, e.EmpEmail, e.EmpTelephone,
              e.EmpDateOfBirth, e.EmpHireDate, e.EmpStatus, e.EmpAddress,
              d.DepartmentName, p.PosName
       FROM Employee e
       LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
       LEFT JOIN Position p ON e.PositionID = p.PositionID
       ORDER BY e.EmpStatus, d.DepartmentName, e.EmpFirstName`
    );

    // Group by status
    const grouped = employees.reduce((acc, emp) => {
      const status = emp.EmpStatus || 'Unknown';
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(emp);
      return acc;
    }, {});

    // Get counts per status
    const counts = {};
    employees.forEach(emp => {
      const status = emp.EmpStatus || 'Unknown';
      counts[status] = (counts[status] || 0) + 1;
    });

    res.json({
      success: true,
      data: grouped,
      counts,
      total: employees.length
    });
  } catch (error) {
    console.error('Full report error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate report' });
  }
};

module.exports = { 
  getAllEmployees, getEmployeeById, createEmployee, 
  updateEmployee, deleteEmployee, searchEmployees,
  getEmployeesOnLeave, getAllEmployeesReport 
};
