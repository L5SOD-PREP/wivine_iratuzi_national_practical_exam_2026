// =============================================
// Employee Routes
// =============================================

const express = require('express');
const router = express.Router();
const { 
  getAllEmployees, getEmployeeById, createEmployee, 
  updateEmployee, deleteEmployee, searchEmployees,
  getEmployeesOnLeave, getAllEmployeesReport 
} = require('../controllers/employeeController');
const { isAuthenticated } = require('../middleware/auth');

// Protected routes - require authentication
router.get('/search', isAuthenticated, searchEmployees);
router.get('/report/on-leave', isAuthenticated, getEmployeesOnLeave);
router.get('/report/all', isAuthenticated, getAllEmployeesReport);
router.get('/', isAuthenticated, getAllEmployees);
router.get('/:id', isAuthenticated, getEmployeeById);
router.post('/', isAuthenticated, createEmployee);
router.put('/:id', isAuthenticated, updateEmployee);
router.delete('/:id', isAuthenticated, deleteEmployee);

module.exports = router;
