const express = require('express')
const router = express.Router()

const Task = require('../models/Task')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all routes below
router.use(authMiddleware)

// GET - Fetch logged-in user's tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.user.id
    }).sort({ createdAt: -1 })

    res.json(tasks)
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch tasks' })
  }
})

// GET - Fetch a single task by ID (only if owned by logged-in user)
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id
    })

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    res.json(task)
  } catch (error) {
    res.status(400).json({ message: 'Invalid task ID' })
  }
})

// POST - Create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, category, dueDate, estimatedDuration, order } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' })
    }

    const task = new Task({
      title: title.trim(),
      description: description ? description.trim() : '',
      status: status || 'pending',
      priority: (priority || 'medium').toLowerCase(),
      category: (category || 'work').toLowerCase(),
      dueDate: dueDate || null,
      estimatedDuration: estimatedDuration ? estimatedDuration.trim() : '',
      order: order !== undefined ? Number(order) : 1,
      user: req.user.id
    })

    const savedTask = await task.save()
    res.status(201).json(savedTask)
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create task' })
  }
})

// POST - Bulk create tasks
router.post('/bulk', async (req, res) => {
  try {
    const { tasks } = req.body

    if (!Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({ message: 'Valid non-empty tasks array is required' })
    }

    const taskDocs = tasks.map((t, idx) => ({
      title: (t.title || 'Untitled Task').trim(),
      description: t.description ? t.description.trim() : '',
      status: t.status || 'pending',
      priority: (t.priority || 'medium').toLowerCase(),
      category: (t.category || 'work').toLowerCase(),
      dueDate: t.dueDate || null,
      estimatedDuration: t.estimatedDuration ? t.estimatedDuration.trim() : '',
      order: t.order !== undefined ? Number(t.order) : idx + 1,
      user: req.user.id
    }))

    const savedTasks = await Task.insertMany(taskDocs)
    res.status(201).json(savedTasks)
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to bulk create tasks' })
  }
})

// PUT - Update logged-in user's task
router.put('/:id', async (req, res) => {
  try {
    const { title, description, status, priority, category, dueDate, estimatedDuration, order } = req.body

    if (title !== undefined && (!title || !title.trim())) {
      return res.status(400).json({ message: 'Task title cannot be empty' })
    }

    const updateFields = {}
    if (title !== undefined) updateFields.title = title.trim()
    if (description !== undefined) updateFields.description = description.trim()
    if (status !== undefined) updateFields.status = status
    if (priority !== undefined) updateFields.priority = priority.toLowerCase()
    if (category !== undefined) updateFields.category = category.toLowerCase()
    if (dueDate !== undefined) updateFields.dueDate = dueDate || null
    if (estimatedDuration !== undefined) updateFields.estimatedDuration = estimatedDuration.trim()
    if (order !== undefined) updateFields.order = Number(order)

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      updateFields,
      {
        returnDocument: 'after',
        runValidators: true
      }
    )

    if (!updatedTask) {
      return res.status(404).json({
        message: 'Task not found or unauthorized'
      })
    }

    res.json(updatedTask)
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update task' })
  }
})

// PATCH - Quick status update
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body
    if (!['pending', 'in-progress', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' })
    }

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { status },
      { returnDocument: 'after', runValidators: true }
    )

    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found or unauthorized' })
    }

    res.json(updatedTask)
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update status' })
  }
})

// DELETE - Delete logged-in user's task
router.delete('/:id', async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    })

    if (!deletedTask) {
      return res.status(404).json({
        message: 'Task not found or unauthorized'
      })
    }

    res.json({
      message: 'Task deleted successfully',
      id: req.params.id
    })
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to delete task' })
  }
})

module.exports = router
