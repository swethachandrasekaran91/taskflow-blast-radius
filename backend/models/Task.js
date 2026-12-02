const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema({
  // Task owner
  user: {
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

  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },

  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },

  category: {
    type: String,
    enum: [
      'personal',
      'college',
      'work',
      'other',
      'planning',
      'design',
      'frontend',
      'backend',
      'database',
      'testing',
      'deployment'
    ],
    default: 'work'
  },

  estimatedDuration: {
    type: String,
    trim: true,
    default: ''
  },

  order: {
    type: Number,
    default: 1
  },

  dueDate: {
    type: Date,
    default: null
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('Task', taskSchema)
