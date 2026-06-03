// =============================================
// Auth Controller
// Handles Login, Logout, and Session Validation
// =============================================

const bcrypt = require('bcrypt');
const db = require('../config/db');

/**
 * POST /api/auth/login
 * Authenticate user with username and password
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Find user by username (join with Employee to get employee details)
    const [users] = await db.query(
      `SELECT u.UserID, u.UserName, u.Password, u.EmpID,
              e.EmpFirstName, e.EmpLastName, e.EmpEmail
       FROM Users u
       JOIN Employee e ON u.EmpID = e.EmpID
       WHERE u.UserName = ?`,
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    const user = users[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.Password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Set session data
    req.session.userId = user.UserID;
    req.session.userName = user.UserName;
    req.session.empId = user.EmpID;

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        userId: user.UserID,
        userName: user.UserName,
        empId: user.EmpID,
        name: `${user.EmpFirstName} ${user.EmpLastName}`,
        email: user.EmpEmail
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * POST /api/auth/logout
 * Destroy user session
 */
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to logout'
      });
    }
    res.clearCookie('connect.sid');
    res.json({
      success: true,
      message: 'Logout successful'
    });
  });
};

/**
 * GET /api/auth/session
 * Validate current session and return user info
 */
const validateSession = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        success: false,
        message: 'No active session'
      });
    }

    const [users] = await db.query(
      `SELECT u.UserID, u.UserName, u.EmpID,
              e.EmpFirstName, e.EmpLastName, e.EmpEmail
       FROM Users u
       JOIN Employee e ON u.EmpID = e.EmpID
       WHERE u.UserID = ?`,
      [req.session.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];
    res.json({
      success: true,
      user: {
        userId: user.UserID,
        userName: user.UserName,
        empId: user.EmpID,
        name: `${user.EmpFirstName} ${user.EmpLastName}`,
        email: user.EmpEmail
      }
    });
  } catch (error) {
    console.error('Session validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * POST /api/auth/forgot-password/get-question
 * Get security question for a username
 */
const getSecurityQuestion = async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ success: false, message: 'Username is required' });
    }

    const [users] = await db.query(
      'SELECT SecurityQuestion FROM Users WHERE UserName = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Username not found' });
    }

    if (!users[0].SecurityQuestion) {
      return res.status(400).json({ success: false, message: 'No security question set for this account. Contact administrator.' });
    }

    res.json({
      success: true,
      question: users[0].SecurityQuestion,
      username
    });
  } catch (error) {
    console.error('Get security question error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * POST /api/auth/forgot-password/verify-answer
 * Verify security answer and allow password reset
 */
const verifySecurityAnswer = async (req, res) => {
  try {
    const { username, answer } = req.body;

    if (!username || !answer) {
      return res.status(400).json({ success: false, message: 'Username and answer are required' });
    }

    const [users] = await db.query(
      'SELECT SecurityAnswer FROM Users WHERE UserName = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Username not found' });
    }

    const isMatch = await bcrypt.compare(answer.toLowerCase().trim(), users[0].SecurityAnswer);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect answer. Please try again.' });
    }

    // Generate a temporary reset token (store in session)
    req.session.resetAllowed = username;

    res.json({
      success: true,
      message: 'Answer verified. You can now reset your password.'
    });
  } catch (error) {
    console.error('Verify answer error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * POST /api/auth/forgot-password/reset
 * Reset password after security question verification
 */
const resetPassword = async (req, res) => {
  try {
    const { username, newPassword } = req.body;

    // Check that this user was verified in this session
    if (!req.session.resetAllowed || req.session.resetAllowed !== username) {
      return res.status(403).json({ success: false, message: 'Please verify your identity first.' });
    }

    if (!username || !newPassword) {
      return res.status(400).json({ success: false, message: 'Username and new password are required' });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await db.query(
      'UPDATE Users SET Password = ? WHERE UserName = ?',
      [hashedPassword, username]
    );

    // Clear the reset session flag
    delete req.session.resetAllowed;

    res.json({
      success: true,
      message: 'Password reset successful. You can now login with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { login, logout, validateSession, getSecurityQuestion, verifySecurityAnswer, resetPassword };
