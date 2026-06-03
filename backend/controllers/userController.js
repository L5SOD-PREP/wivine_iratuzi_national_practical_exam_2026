// =============================================
// User Controller
// Full CRUD operations
// =============================================

const bcrypt = require('bcrypt');
const db = require('../config/db');

/**
 * GET /api/users
 * Get all users with employee info
 */
const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT u.UserID, u.UserName, u.EmpID, u.SecurityQuestion,
              e.EmpFirstName, e.EmpLastName, e.EmpEmail
       FROM Users u
       JOIN Employee e ON u.EmpID = e.EmpID
       ORDER BY u.UserID DESC`
    );
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

/**
 * GET /api/users/:id
 * Get user by ID
 */
const getUserById = async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT u.UserID, u.UserName, u.EmpID, u.SecurityQuestion,
              e.EmpFirstName, e.EmpLastName, e.EmpEmail
       FROM Users u
       JOIN Employee e ON u.EmpID = e.EmpID
       WHERE u.UserID = ?`,
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: users[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch user' });
  }
};

/**
 * POST /api/users
 * Create a new user
 */
const createUser = async (req, res) => {
  try {
    const { UserName, Password, EmpID, SecurityQuestion, SecurityAnswer } = req.body;

    if (!UserName || !Password || !EmpID) {
      return res.status(400).json({ success: false, message: 'Username, password, and employee are required' });
    }

    if (!SecurityQuestion || !SecurityAnswer) {
      return res.status(400).json({ success: false, message: 'Security question and answer are required for password recovery' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(Password, salt);
    const hashedAnswer = await bcrypt.hash(SecurityAnswer.toLowerCase().trim(), salt);

    const [result] = await db.query(
      'INSERT INTO Users (UserName, Password, EmpID, SecurityQuestion, SecurityAnswer) VALUES (?, ?, ?, ?, ?)',
      [UserName, hashedPassword, EmpID, SecurityQuestion, hashedAnswer]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: { UserID: result.insertId }
    });
  } catch (error) {
    console.error('Create user error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Username already exists or employee already has a user account' });
    }
    res.status(500).json({ success: false, message: 'Failed to create user' });
  }
};

/**
 * PUT /api/users/:id
 * Update a user
 */
const updateUser = async (req, res) => {
  try {
    const { UserName, Password, EmpID, SecurityQuestion, SecurityAnswer } = req.body;

    if (!UserName || !EmpID) {
      return res.status(400).json({ success: false, message: 'Username and employee are required' });
    }

    let query = 'UPDATE Users SET UserName = ?, EmpID = ?';
    let params = [UserName, EmpID];

    // If password is provided, hash and update it
    if (Password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(Password, salt);
      query += ', Password = ?';
      params.push(hashedPassword);
    }

    // If security answer is provided, update it
    if (SecurityAnswer) {
      const salt = await bcrypt.genSalt(10);
      const hashedAnswer = await bcrypt.hash(SecurityAnswer.toLowerCase().trim(), salt);
      query += ', SecurityQuestion = ?, SecurityAnswer = ?';
      params.push(SecurityQuestion, hashedAnswer);
    }

    query += ' WHERE UserID = ?';
    params.push(req.params.id);

    const [result] = await db.query(query, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Username already exists or employee already has a user account' });
    }
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
};

/**
 * DELETE /api/users/:id
 * Delete a user
 */
const deleteUser = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Users WHERE UserID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};

/**
 * GET /api/users/employees-without-accounts
 * Get employees who don't have user accounts yet (for user creation form)
 */
const getEmployeesWithoutAccounts = async (req, res) => {
  try {
    const [employees] = await db.query(
      `SELECT e.EmpID, e.EmpFirstName, e.EmpLastName, e.EmpEmail
       FROM Employee e
       WHERE e.EmpID NOT IN (SELECT EmpID FROM Users)
       ORDER BY e.EmpFirstName`
    );
    res.json({ success: true, data: employees });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch employees' });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, getEmployeesWithoutAccounts };
