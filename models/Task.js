const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  deadline: {
    type: Date,
    required: true
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true,
    min: 15
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  studySessions: [{
    startTime: Date,
    endTime: Date,
    duration: Number // minutes
  }],
  suggestedSlots: [{
    date: Date,
    startTime: String,
    endTime: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);

