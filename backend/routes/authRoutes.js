// =============================================
// Auth Routes
// =============================================

const express = require('express');
const router = express.Router();
const { login, logout, validateSession, getSecurityQuestion, verifySecurityAnswer, resetPassword } = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

router.post('/login', login);
router.post('/logout', isAuthenticated, logout);
router.get('/session', validateSession);

// Forgot password routes
router.post('/forgot-password/get-question', getSecurityQuestion);
router.post('/forgot-password/verify-answer', verifySecurityAnswer);
router.post('/forgot-password/reset', resetPassword);

module.exports = router;
