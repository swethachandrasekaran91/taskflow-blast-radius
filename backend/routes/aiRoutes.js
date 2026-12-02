const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const { generateStructuredJson } = require('../utils/geminiClient')

// Require authenticated user for all AI routes
router.use(authMiddleware)

/**
 * POST /api/ai/generate-tasks
 * Uses Gemini AI to generate a detailed, project-specific development task roadmap
 */
router.post('/generate-tasks', async (req, res) => {
  try {
    const { projectTitle } = req.body

    if (!projectTitle || !projectTitle.trim()) {
      return res.status(400).json({
        message: 'Project title is required. Please provide a title such as "Student Management System" or "E-commerce Website".'
      })
    }

    const trimmedTitle = projectTitle.trim()

    const prompt = `You are an elite Principal Software Architect and Technical Project Manager.
Analyze this software project: "${trimmedTitle}".
Understand the domain, functional requirements, technical architecture, and real-world implementation needs.
Deconstruct this project into a comprehensive, highly practical, and actionable development roadmap of 6 to 10 distinct tasks.

MANDATORY RULES:
1. Generate specific, domain-tailored tasks strictly related to "${trimmedTitle}". DO NOT generate generic "Task 1", "Setup project", or repeated filler tasks.
2. Cover the complete software development lifecycle: Requirements Analysis, Architecture & Database, Backend APIs, Frontend UI, Security, Testing, and Deployment.
3. Order the tasks chronologically in logical development order (order: 1, 2, 3, ...).
4. Priority must be strictly one of: "high", "medium", "low".
5. Category must be strictly one of: "planning", "design", "frontend", "backend", "database", "testing", "deployment", "work", "personal", "college", "other".
6. Provide an accurate Estimated Duration (e.g., "1-2 days", "3-4 days", "1 week", "4 hours").
7. Detailed Description must contain concrete technical guidance specific to this project domain.

Output STRICTLY a JSON array with no conversational prose or markdown formatting:
[
  {
    "order": 1,
    "title": "Specific Task Title",
    "description": "Concrete technical requirements and implementation guidelines.",
    "priority": "high",
    "category": "planning",
    "estimatedDuration": "2-3 days"
  }
]`

    const { parsed: parsedTasks, modelUsed } = await generateStructuredJson(prompt, '[AI Task Generator]')

    if (!Array.isArray(parsedTasks) || parsedTasks.length === 0) {
      return res.status(502).json({
        message: 'AI did not produce a valid task list. Please try again with a different project title.'
      })
    }

    // Normalize tasks and generate staggered due dates
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const validCategories = [
      'personal', 'college', 'work', 'other',
      'planning', 'design', 'frontend', 'backend', 'database', 'testing', 'deployment'
    ]
    const validPriorities = ['high', 'medium', 'low']

    const normalizedTasks = parsedTasks.map((task, index) => {
      const orderNum = Number(task.order) || (index + 1)

      const priority = validPriorities.includes(String(task.priority || '').toLowerCase())
        ? String(task.priority).toLowerCase()
        : 'medium'

      const rawCat = String(task.category || 'work').toLowerCase()
      const category = validCategories.includes(rawCat) ? rawCat : 'work'

      // Stagger due dates: 3 days per task order step
      const dueDate = new Date(today)
      dueDate.setDate(dueDate.getDate() + Math.max(1, orderNum * 3))

      return {
        id: `ai-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 7)}`,
        order: orderNum,
        title: String(task.title || `Task #${orderNum}`).trim(),
        description: String(task.description || '').trim(),
        priority,
        category,
        estimatedDuration: String(task.estimatedDuration || '2-3 days').trim(),
        status: 'pending',
        dueDate: dueDate.toISOString().split('T')[0]
      }
    })

    // Sort chronologically by development order
    normalizedTasks.sort((a, b) => a.order - b.order)

    res.json({
      success: true,
      projectTitle: trimmedTitle,
      modelUsed,
      taskCount: normalizedTasks.length,
      tasks: normalizedTasks
    })
  } catch (error) {
    console.error('[AI Task Generator] Error:', error)
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to generate tasks using Gemini AI. Please try again.',
      ...(error.raw ? { raw: error.raw } : {})
    })
  }
})

module.exports = router
