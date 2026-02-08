const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
    trim: true
  },
  activity: {
    type: String,
    required: true,
    trim: true
  },
  groupName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  verified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

groupSchema.index({ location: 1 });
groupSchema.index({ activity: 1 });
groupSchema.index({ groupName: 1 });

module.exports = mongoose.model('Group', groupSchema);
