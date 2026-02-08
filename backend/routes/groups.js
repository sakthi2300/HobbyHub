const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const jwt = require('jsonwebtoken');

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

// GET /api/groups - Get all groups or filter by city and activity
router.get('/', async (req, res) => {
  try {
    const { city, activity } = req.query;
    let query = {};
    
    if (city) {
      query.location = { $regex: city, $options: 'i' };
    }
    
    if (activity) {
      query.activity = { $regex: activity, $options: 'i' };
    }
    
    const groups = await Group.find(query).sort({ createdAt: -1 });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/groups - Create a new group
router.post('/', async (req, res) => {
  try {
    const { location, activity, groupName, description, verified } = req.body;
    
    const group = new Group({
      location,
      activity,
      groupName,
      description,
      verified: verified || false
    });
    
    await group.save();
    res.status(201).json(group);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/groups/nearby?location=&sport=
router.get('/nearby', async (req, res) => {
  try {
    const { location = '', sport = '' } = req.query;
    const groups = await Group.find({
      location: { $regex: location, $options: 'i' },
      activity: { $regex: sport, $options: 'i' }
    }).select('groupName location activity description').limit(50).lean();
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/groups/search?name=
router.get('/search', async (req, res) => {
  try {
    const { name = '' } = req.query;
    const groups = await Group.find({
      groupName: { $regex: name, $options: 'i' }
    }).select('groupName location activity description').limit(50).lean();
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/groups/:id/join - Join a group
router.post('/:id/join', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Group.findByIdAndUpdate(
      id,
      { $addToSet: { members: req.userId } },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ error: 'Group not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/groups/relocation - Get groups for relocation mode
router.get('/relocation', async (req, res) => {
  try {
    const { fromCity, toCity } = req.query;
    
    if (!toCity) {
      return res.status(400).json({ error: 'toCity parameter is required' });
    }
    
    // Find groups in the destination city
    const groups = await Group.find({
      location: { $regex: toCity, $options: 'i' }
    }).sort({ createdAt: -1 });
    
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
