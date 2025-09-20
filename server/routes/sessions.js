const express = require('express');
const { body, validationResult } = require('express-validator');
const Session = require('../models/Session');
const Sport = require('../models/Sport');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/sessions
// @desc    Get all sessions with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { sport, date, status, skillLevel } = req.query;
    let query = {};

    if (sport) query.sport = sport;
    if (date) query.date = { $gte: new Date(date) };
    if (status) query.status = status;
    if (skillLevel && skillLevel !== 'all') query.skillLevel = skillLevel;

    const sessions = await Session.find(query)
      .populate('sport', 'name category')
      .populate('createdBy', 'name')
      .populate('participants.user', 'name email')
      .sort({ date: 1, startTime: 1 });

    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/sessions/:id
// @desc    Get single session
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('sport', 'name category description')
      .populate('createdBy', 'name email')
      .populate('participants.user', 'name email skillLevel');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json(session);
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/sessions
// @desc    Create a new session
// @access  Private
router.post('/', [
  auth,
  body('sport').isMongoId().withMessage('Valid sport ID is required'),
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required'),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required'),
  body('location').trim().isLength({ min: 3 }).withMessage('Location must be at least 3 characters'),
  body('maxParticipants').isInt({ min: 1 }).withMessage('Maximum participants must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      sport,
      title,
      description,
      date,
      startTime,
      endTime,
      location,
      maxParticipants,
      skillLevel,
      cost,
      notes
    } = req.body;

    // Verify sport exists
    const sportExists = await Sport.findById(sport);
    if (!sportExists) {
      return res.status(400).json({ message: 'Sport not found' });
    }

    // Check if session date is in the future
    const sessionDate = new Date(date);
    if (sessionDate < new Date()) {
      return res.status(400).json({ message: 'Session date must be in the future' });
    }

    const session = new Session({
      sport,
      title,
      description,
      date: sessionDate,
      startTime,
      endTime,
      location,
      maxParticipants,
      skillLevel: skillLevel || 'all',
      cost: cost || 0,
      notes,
      createdBy: req.user._id
    });

    await session.save();
    await session.populate('sport', 'name category');
    await session.populate('createdBy', 'name');

    res.status(201).json(session);
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/sessions/:id
// @desc    Update a session
// @access  Private (Creator only)
router.put('/:id', [
  auth,
  body('title').optional().trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('date').optional().isISO8601().withMessage('Valid date is required'),
  body('startTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required'),
  body('endTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required'),
  body('location').optional().trim().isLength({ min: 3 }).withMessage('Location must be at least 3 characters'),
  body('maxParticipants').optional().isInt({ min: 1 }).withMessage('Maximum participants must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is the creator or admin
    if (session.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this session' });
    }

    // Check if session can be updated (not completed or cancelled)
    if (session.status === 'completed' || session.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot update completed or cancelled session' });
    }

    const updatedSession = await Session.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    )
      .populate('sport', 'name category')
      .populate('createdBy', 'name')
      .populate('participants.user', 'name email');

    res.json(updatedSession);
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/sessions/:id/join
// @desc    Join a session
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if session is still available
    if (session.status !== 'upcoming') {
      return res.status(400).json({ message: 'Session is not available for joining' });
    }

    // Check if user is already a participant
    const isAlreadyParticipant = session.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (isAlreadyParticipant) {
      return res.status(400).json({ message: 'You are already registered for this session' });
    }

    // Check if session is full
    if (session.participants.length >= session.maxParticipants) {
      return res.status(400).json({ message: 'Session is full' });
    }

    // Add user to participants
    session.participants.push({ user: req.user._id });
    session.currentParticipants = session.participants.length;

    await session.save();
    await session.populate('participants.user', 'name email');

    res.json(session);
  } catch (error) {
    console.error('Join session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/sessions/:id/leave
// @desc    Leave a session
// @access  Private
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is a participant
    const participantIndex = session.participants.findIndex(
      p => p.user.toString() === req.user._id.toString()
    );

    if (participantIndex === -1) {
      return res.status(400).json({ message: 'You are not registered for this session' });
    }

    // Remove user from participants
    session.participants.splice(participantIndex, 1);
    session.currentParticipants = session.participants.length;

    await session.save();
    await session.populate('participants.user', 'name email');

    res.json(session);
  } catch (error) {
    console.error('Leave session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/sessions/:id
// @desc    Cancel a session
// @access  Private (Creator or Admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is the creator or admin
    if (session.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this session' });
    }

    // Update session status to cancelled
    session.status = 'cancelled';
    await session.save();

    res.json({ message: 'Session cancelled successfully' });
  } catch (error) {
    console.error('Cancel session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
