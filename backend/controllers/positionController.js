// =============================================
// Position Controller
// Full CRUD operations
// =============================================

const db = require('../config/db');

/**
 * GET /api/positions
 * Get all positions
 */
const getAllPositions = async (req, res) => {
  try {
    const [positions] = await db.query(
      `SELECT p.*,
              (SELECT COUNT(*) FROM Employee e WHERE e.PositionID = p.PositionID) AS EmployeeCount
       FROM Position p
       ORDER BY p.PosName`
    );
    res.json({ success: true, data: positions });
  } catch (error) {
    console.error('Get positions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch positions' });
  }
};

/**
 * GET /api/positions/:id
 * Get position by ID
 */
const getPositionById = async (req, res) => {
  try {
    const [positions] = await db.query(
      `SELECT p.*,
              (SELECT COUNT(*) FROM Employee e WHERE e.PositionID = p.PositionID) AS EmployeeCount
       FROM Position p
       WHERE p.PositionID = ?`,
      [req.params.id]
    );

    if (positions.length === 0) {
      return res.status(404).json({ success: false, message: 'Position not found' });
    }

    res.json({ success: true, data: positions[0] });
  } catch (error) {
    console.error('Get position error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch position' });
  }
};

/**
 * POST /api/positions
 * Create a new position
 */
const createPosition = async (req, res) => {
  try {
    const { PosName, RequiredQualification } = req.body;

    if (!PosName) {
      return res.status(400).json({ success: false, message: 'Position name is required' });
    }

    const [result] = await db.query(
      'INSERT INTO Position (PosName, RequiredQualification) VALUES (?, ?)',
      [PosName, RequiredQualification || null]
    );

    res.status(201).json({
      success: true,
      message: 'Position created successfully',
      data: { PositionID: result.insertId }
    });
  } catch (error) {
    console.error('Create position error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Position name already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to create position' });
  }
};

/**
 * PUT /api/positions/:id
 * Update a position
 */
const updatePosition = async (req, res) => {
  try {
    const { PosName, RequiredQualification } = req.body;

    if (!PosName) {
      return res.status(400).json({ success: false, message: 'Position name is required' });
    }

    const [result] = await db.query(
      'UPDATE Position SET PosName = ?, RequiredQualification = ? WHERE PositionID = ?',
      [PosName, RequiredQualification || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Position not found' });
    }

    res.json({ success: true, message: 'Position updated successfully' });
  } catch (error) {
    console.error('Update position error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Position name already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to update position' });
  }
};

/**
 * DELETE /api/positions/:id
 * Delete a position
 */
const deletePosition = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Position WHERE PositionID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Position not found' });
    }

    res.json({ success: true, message: 'Position deleted successfully' });
  } catch (error) {
    console.error('Delete position error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete position' });
  }
};

module.exports = { getAllPositions, getPositionById, createPosition, updatePosition, deletePosition };
