const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Message = require('../models/Message');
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

async function ensureFriends(req, res, next) {
  const otherUserId = req.params.otherUserId || req.body.otherUserId || req.query.otherUserId;
  if (!otherUserId || !mongoose.Types.ObjectId.isValid(otherUserId)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }
  const me = await User.findById(req.userId).select('friends').lean();
  const they = await User.findById(otherUserId).select('friends').lean();
  const a = me?.friends?.some(id => String(id) === String(otherUserId));
  const b = they?.friends?.some(id => String(id) === String(req.userId));
  if (!a || !b) return res.status(403).json({ error: 'Not friends' });
  next();
}

// GET recent messages for a group
router.get('/group/:groupId', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return res.status(400).json({ error: 'Invalid groupId' });
  }
  const messages = await Message.find({ groupId }).sort({ timestamp: -1 }).limit(50).lean();
  res.json(messages.reverse());
});

// GET recent messages between two users (personal chat)
router.get('/personal/:otherUserId', authMiddleware, ensureFriends, async (req, res) => {
  const { otherUserId } = req.params;
  const userId = req.userId;
  if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }
  const messages = await Message.find({
    $or: [
      { senderId: userId, receiverId: otherUserId },
      { senderId: otherUserId, receiverId: userId }
    ]
  }).sort({ timestamp: -1 }).limit(50).lean();
  res.json(messages.reverse());
});

module.exports = router;


