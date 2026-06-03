// =============================================
// User Routes
// =============================================

const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, createUser, updateUser, deleteUser, getEmployeesWithoutAccounts } = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/employees-without-accounts', isAuthenticated, getEmployeesWithoutAccounts);
router.get('/', isAuthenticated, getAllUsers);
router.get('/:id', isAuthenticated, getUserById);
router.post('/', isAuthenticated, createUser);
router.put('/:id', isAuthenticated, updateUser);
router.delete('/:id', isAuthenticated, deleteUser);

module.exports = router;
