// =============================================
// Department Routes
// =============================================

const express = require('express');
const router = express.Router();
const { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, getAllDepartments);
router.get('/:id', isAuthenticated, getDepartmentById);
router.post('/', isAuthenticated, createDepartment);
router.put('/:id', isAuthenticated, updateDepartment);
router.delete('/:id', isAuthenticated, deleteDepartment);

module.exports = router;
