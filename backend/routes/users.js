const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Group = require('../models/Group');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// GET /api/users/me
router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId).lean();
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    currentLocation: user.currentLocation,
    previousLocation: user.previousLocation,
    favoriteSport: user.favoriteSport,
    createdAt: user.createdAt
  });
});

// PUT /api/users/me
router.put('/me', authMiddleware, async (req, res) => {
  const { name, currentLocation, previousLocation, favoriteSport } = req.body;
  const updated = await User.findByIdAndUpdate(
    req.userId,
    { $set: { name, currentLocation, previousLocation, favoriteSport } },
    { new: true }
  ).lean();
  res.json({
    id: updated._id,
    name: updated.name,
    email: updated.email,
    currentLocation: updated.currentLocation,
    previousLocation: updated.previousLocation,
    favoriteSport: updated.favoriteSport,
    createdAt: updated.createdAt
  });
});

// PUT /api/users/update (alias for spec)
router.put('/update', authMiddleware, async (req, res) => {
  const { name, currentLocation, previousLocation, favoriteSport } = req.body;
  const updated = await User.findByIdAndUpdate(
    req.userId,
    { $set: { name, currentLocation, previousLocation, favoriteSport } },
    { new: true }
  ).lean();
  res.json({
    id: updated._id,
    name: updated.name,
    email: updated.email,
    currentLocation: updated.currentLocation,
    previousLocation: updated.previousLocation,
    favoriteSport: updated.favoriteSport,
    createdAt: updated.createdAt
  });
});

// GET /api/users/recommendations?city=currentLocation&sport=favoriteSport
router.get('/recommendations', authMiddleware, async (req, res) => {
  const { city = '', sport = '' } = req.query;

  const users = await User.find({
    currentLocation: { $regex: city, $options: 'i' },
    favoriteSport: { $regex: sport, $options: 'i' },
    _id: { $ne: req.userId }
  }).select('name email currentLocation favoriteSport').limit(20).lean();

  const groups = await Group.find({
    location: { $regex: city, $options: 'i' },
    activity: { $regex: sport, $options: 'i' }
  }).select('groupName location activity description').limit(20).lean();

  res.json({ users, groups });
});

// GET /api/users/nearby?location=&sport=
router.get('/nearby', authMiddleware, async (req, res) => {
  const { location = '', sport = '' } = req.query;
  const users = await User.find({
    currentLocation: { $regex: location, $options: 'i' },
    favoriteSport: { $regex: sport, $options: 'i' },
    _id: { $ne: req.userId }
  }).select('name email currentLocation favoriteSport').limit(50).lean();
  res.json(users);
});

// GET /api/users/search?query=&name=
router.get('/search', authMiddleware, async (req, res) => {
  const { query = '', name = '' } = req.query;
  const q = query || name;
  const users = await User.find({
    _id: { $ne: req.userId },
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { currentLocation: { $regex: q, $options: 'i' } },
      { favoriteSport: { $regex: q, $options: 'i' } }
    ]
  }).select('name email currentLocation favoriteSport').limit(50).lean();
  res.json(users);
});

module.exports = router;


