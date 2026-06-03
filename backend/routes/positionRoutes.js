// =============================================
// Position Routes
// =============================================

const express = require('express');
const router = express.Router();
const { getAllPositions, getPositionById, createPosition, updatePosition, deletePosition } = require('../controllers/positionController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, getAllPositions);
router.get('/:id', isAuthenticated, getPositionById);
router.post('/', isAuthenticated, createPosition);
router.put('/:id', isAuthenticated, updatePosition);
router.delete('/:id', isAuthenticated, deletePosition);

module.exports = router;
