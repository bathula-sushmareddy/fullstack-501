const express = require('express');
const Session = require('../models/Session');
const Sport = require('../models/Sport');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// ===== GET /api/reports/sessions =====
router.get('/sessions', [auth, adminAuth], async (req, res) => {
  try {
    const { startDate, endDate, sport } = req.query;

    let query = {};
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    if (sport) query.sport = sport;

    const sessions = await Session.find(query)
      .populate('sport', 'name')
      .populate('createdBy', 'name')
      .populate('participants.user', 'name')
      .sort({ date: -1 });

    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'completed').length;
    const cancelledSessions = sessions.filter(s => s.status === 'cancelled').length;
    const upcomingSessions = sessions.filter(s => s.status === 'upcoming').length;
    const totalParticipants = sessions.reduce((sum, s) => sum + s.participants.length, 0);
    const averageParticipants = totalSessions ? (totalParticipants / totalSessions).toFixed(2) : 0;

    // Sport-wise stats
    const sportStats = {};
    sessions.forEach(session => {
      const sportName = session.sport?.name || 'Unknown';
      if (!sportStats[sportName]) {
        sportStats[sportName] = { totalSessions: 0, totalParticipants: 0, completedSessions: 0, cancelledSessions: 0 };
      }
      sportStats[sportName].totalSessions++;
      sportStats[sportName].totalParticipants += session.participants.length;
      if (session.status === 'completed') sportStats[sportName].completedSessions++;
      if (session.status === 'cancelled') sportStats[sportName].cancelledSessions++;
    });

    res.json({
      summary: { totalSessions, completedSessions, cancelledSessions, upcomingSessions, totalParticipants, averageParticipants },
      sportStats,
      sessions
    });

  } catch (error) {
    console.error('Get session reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== GET /api/reports/users =====
router.get('/users', [auth, adminAuth], async (req, res) => {
  try {
    const users = await User.find().select('-password');

    const totalUsers = users.length;
    const adminUsers = users.filter(u => u.role === 'admin').length;
    const playerUsers = users.filter(u => u.role === 'player').length;

    const userStats = await Promise.all(users.map(async (user) => {
      const sessionsCreated = await Session.countDocuments({ createdBy: user._id });
      const sessionsJoined = await Session.countDocuments({ 'participants.user': user._id });

      return {
        id: user._id,
        name: user.name || 'Unknown',
        email: user.email,
        role: user.role,
        skillLevel: user.skillLevel || 'N/A',
        sessionsCreated,
        sessionsJoined,
        joinedAt: user.createdAt
      };
    }));

    res.json({
      summary: { totalUsers, adminUsers, playerUsers },
      users: userStats
    });

  } catch (error) {
    console.error('Get user reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== GET /api/reports/sports =====
router.get('/sports', [auth, adminAuth], async (req, res) => {
  try {
    const sports = await Sport.find().populate('createdBy', 'name');

    const sportStats = await Promise.all(sports.map(async (sport) => {
      const totalSessions = await Session.countDocuments({ sport: sport._id });
      const upcomingSessions = await Session.countDocuments({ sport: sport._id, status: 'upcoming' });
      const completedSessions = await Session.countDocuments({ sport: sport._id, status: 'completed' });

      const sessions = await Session.find({ sport: sport._id });
      const totalParticipants = sessions.reduce((sum, s) => sum + s.participants.length, 0);

      return {
        id: sport._id,
        name: sport.name || 'Unnamed Sport',
        category: sport.category || 'other',
        isActive: sport.isActive,
        totalSessions,
        upcomingSessions,
        completedSessions,
        totalParticipants,
        averageParticipants: totalSessions ? (totalParticipants / totalSessions).toFixed(2) : 0,
        createdBy: sport.createdBy?.name || 'Admin',
        createdAt: sport.createdAt
      };
    }));

    res.json(sportStats);

  } catch (error) {
    console.error('Get sports reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
