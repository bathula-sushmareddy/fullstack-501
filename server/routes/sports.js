const express = require('express');
const { body, validationResult } = require('express-validator');
const Sport = require('../models/Sport');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/sports
// @desc    Get all sports (only active ones)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const sports = await Sport.find({ isActive: true }).populate('createdBy', 'name');
    res.json(sports);
  } catch (error) {
    console.error('Get sports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/sports/:id
// @desc    Get single sport
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id).populate('createdBy', 'name');
    if (!sport || !sport.isActive) {
      return res.status(404).json({ message: 'Sport not found' });
    }
    res.json(sport);
  } catch (error) {
    console.error('Get sport error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/sports
// @desc    Create a new sport
// @access  Private (Admin only)
router.post(
  '/',
  [
    auth,
    adminAuth,
    body('name').trim().isLength({ min: 2 }).withMessage('Sport name must be at least 2 characters'),
    body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    body('category').isIn(['indoor', 'outdoor', 'water', 'winter', 'combat', 'other']).withMessage('Invalid category'),
    body('minPlayers').isInt({ min: 1 }).withMessage('Minimum players must be at least 1'),
    body('maxPlayers').isInt({ min: 1 }).withMessage('Maximum players must be at least 1'),
    body('duration').isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, description, category, equipment, minPlayers, maxPlayers, duration } = req.body;

      // Check duplicate sport name
      const existingSport = await Sport.findOne({ name: new RegExp(`^${name}$`, 'i') });
      if (existingSport) {
        return res.status(400).json({ message: 'Sport with this name already exists' });
      }

      const sport = new Sport({
        name,
        description,
        category,
        equipment: equipment || [],
        minPlayers,
        maxPlayers,
        duration,
        createdBy: req.user._id,
        isActive: true, // ✅ ensure active by default
      });

      await sport.save();
      await sport.populate('createdBy', 'name');

      res.status(201).json(sport);
    } catch (error) {
      console.error('Create sport error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/sports/:id
// @desc    Update a sport
// @access  Private (Admin only)
router.put(
  '/:id',
  [
    auth,
    adminAuth,
    body('name').optional().trim().isLength({ min: 2 }).withMessage('Sport name must be at least 2 characters'),
    body('description').optional().trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    body('category').optional().isIn(['indoor', 'outdoor', 'water', 'winter', 'combat', 'other']).withMessage('Invalid category'),
    body('minPlayers').optional().isInt({ min: 1 }).withMessage('Minimum players must be at least 1'),
    body('maxPlayers').optional().isInt({ min: 1 }).withMessage('Maximum players must be at least 1'),
    body('duration').optional().isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const sport = await Sport.findById(req.params.id);
      if (!sport || !sport.isActive) {
        return res.status(404).json({ message: 'Sport not found' });
      }

      // Prevent duplicate names
      if (req.body.name && req.body.name !== sport.name) {
        const existingSport = await Sport.findOne({ name: new RegExp(`^${req.body.name}$`, 'i') });
        if (existingSport) {
          return res.status(400).json({ message: 'Sport with this name already exists' });
        }
      }

      Object.assign(sport, req.body); // update fields
      await sport.save();
      await sport.populate('createdBy', 'name');

      res.json(sport);
    } catch (error) {
      console.error('Update sport error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/sports/:id
// @desc    Delete a sport (soft delete)
// @access  Private (Admin only)
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id);
    if (!sport) {
      return res.status(404).json({ message: 'Sport not found' });
    }

    sport.isActive = false;
    await sport.save();

    res.json({ message: 'Sport deleted successfully' });
  } catch (error) {
    console.error('Delete sport error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
