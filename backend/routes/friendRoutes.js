const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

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

// POST /api/friends/request { receiverId }
router.post('/request', authMiddleware, async (req, res) => {
  const { receiverId } = req.body;
  const senderId = req.userId;
  if (!mongoose.Types.ObjectId.isValid(receiverId)) return res.status(400).json({ error: 'Invalid receiverId' });
  if (String(receiverId) === String(senderId)) return res.status(400).json({ error: 'Cannot add yourself' });
  const sender = await User.findById(senderId);
  const receiver = await User.findById(receiverId);
  if (!receiver) return res.status(404).json({ error: 'User not found' });
  if (receiver.friends.includes(senderId)) return res.status(400).json({ error: 'Already friends' });
  if (receiver.friendRequests.includes(senderId)) return res.status(400).json({ error: 'Request already sent' });
  receiver.friendRequests.push(senderId);
  await receiver.save();
  res.json({ message: 'Request sent' });
});

// POST /api/friends/accept { senderId }
router.post('/accept', authMiddleware, async (req, res) => {
  const { senderId } = req.body;
  const receiverId = req.userId;
  if (!mongoose.Types.ObjectId.isValid(senderId)) return res.status(400).json({ error: 'Invalid senderId' });
  const receiver = await User.findById(receiverId);
  const sender = await User.findById(senderId);
  if (!sender) return res.status(404).json({ error: 'Sender not found' });
  receiver.friendRequests = receiver.friendRequests.filter(id => String(id) !== String(senderId));
  if (!receiver.friends.includes(senderId)) receiver.friends.push(senderId);
  if (!sender.friends.includes(receiverId)) sender.friends.push(receiverId);
  await receiver.save();
  await sender.save();
  res.json({ message: 'Friend added' });
});

// GET /api/friends/requests/:userId
router.get('/requests/:userId', authMiddleware, async (req, res) => {
  const { userId } = req.params;
  if (String(userId) !== String(req.userId)) return res.status(403).json({ error: 'Forbidden' });
  const user = await User.findById(userId).populate('friendRequests', 'name email currentLocation favoriteSport').lean();
  res.json(user?.friendRequests || []);
});

// GET /api/friends/list/:userId
router.get('/list/:userId', authMiddleware, async (req, res) => {
  const { userId } = req.params;
  if (String(userId) !== String(req.userId)) return res.status(403).json({ error: 'Forbidden' });
  const user = await User.findById(userId).populate('friends', 'name email currentLocation favoriteSport').lean();
  res.json(user?.friends || []);
});

module.exports = router;


