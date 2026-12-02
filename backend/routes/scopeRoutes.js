const express = require('express')
const router = express.Router()
const Task = require('../models/Task')
const authMiddleware = require('../middleware/authMiddleware')
const { generateStructuredJson } = require('../utils/geminiClient')

// Enforce JWT authentication and strict user-level task isolation
router.use(authMiddleware)

const VALID_PRIORITIES = ['low', 'medium', 'high']
const VALID_CATEGORIES = [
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
]

function normalizePriority(value, fallback = 'high') {
  const lower = String(value || '').toLowerCase().trim()
  return VALID_PRIORITIES.includes(lower) ? lower : fallback
}

function normalizeCategory(value, fallback = 'work') {
  const lower = String(value || '').toLowerCase().trim()
  return VALID_CATEGORIES.includes(lower) ? lower : fallback
}

/**
 * POST /api/scope/simulate
 * Analyzes how a mid-project requirement change impacts the user's real MongoDB tasks
 */
router.post('/simulate', async (req, res) => {
  try {
    const { changeRequest } = req.body
    if (!changeRequest || !changeRequest.trim()) {
      return res.status(400).json({ message: 'Please enter a requirement change to simulate.' })
    }

    const trimmedChange = changeRequest.trim()
    const existingTasks = await Task.find({ user: req.user.id })
      .select('_id title description status priority category dueDate estimatedDuration')
      .lean()

    const taskSnapshot = existingTasks.map((t) => ({
      _id: String(t._id),
      title: t.title,
      description: t.description || '',
      status: t.status,
      priority: t.priority,
      category: t.category,
      dueDate: t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : null
    }))

    const prompt = `You are a Principal Software Architect analyzing mid-project scope creep and architectural blast radius.

Proposed Mid-Project Requirement Change:
"${trimmedChange}"

Current Project Tasks in Database (${taskSnapshot.length} total):
${JSON.stringify(taskSnapshot, null, 2)}

Analyze the blast radius of this requirement change against the existing tasks and return ONLY valid JSON matching this exact schema:
{
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "delayDays": <integer >= 0 representing estimated schedule slippage in days>,
  "executiveSummary": "<2-sentence technical impact assessment referencing architecture, dependencies, and risk>",
  "architecturalTradeoff": "<1-sentence concise recommendation to minimize rework>",
  "impactedTasks": [
    {
      "taskId": "<exact _id string from Current Project Tasks>",
      "severity": "breaking" | "rework",
      "reason": "<concise technical explanation why this task breaks or requires rework>"
    }
  ],
  "newTasks": [
    {
      "title": "<specific new engineering task title>",
      "description": "<concrete technical implementation details>",
      "priority": "high" | "medium" | "low",
      "category": "planning" | "design" | "frontend" | "backend" | "database" | "testing" | "deployment" | "work",
      "estimatedDuration": "<e.g. 1-2 days, 4 hours, 3 days>"
    }
  ]
}

RULES:
- Only include taskId values in "impactedTasks" that literally exist in Current Project Tasks above.
- Mark tasks as "breaking" when completed/active assumptions, schemas, auth contracts, or APIs break; mark as "rework" when UI/tests/docs need modification.
- Generate 2 to 5 concrete, actionable "newTasks" required to fulfill the change safely.`

    const { parsed: rawSimulation, modelUsed } = await generateStructuredJson(prompt, '[Scope Simulator]')

    const validTaskMap = new Map(taskSnapshot.map((t) => [t._id, t]))

    // Filter out any hallucinated taskIds and enrich with task metadata for UI clarity
    const seenIds = new Set()
    const impactedTasks = Array.isArray(rawSimulation.impactedTasks)
      ? rawSimulation.impactedTasks
          .filter((item) => {
            const id = String(item?.taskId || '').trim()
            if (!id || !validTaskMap.has(id) || seenIds.has(id)) return false
            seenIds.add(id)
            return true
          })
          .map((item) => {
            const id = String(item.taskId).trim()
            const sourceTask = validTaskMap.get(id)
            const severity = String(item.severity || '').toLowerCase() === 'breaking' ? 'breaking' : 'rework'
            return {
              taskId: id,
              title: sourceTask.title,
              currentStatus: sourceTask.status,
              category: sourceTask.category,
              severity,
              reason: String(item.reason || 'Requires architectural updates due to scope change.').trim()
            }
          })
      : []

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const newTasks = Array.isArray(rawSimulation.newTasks)
      ? rawSimulation.newTasks.map((t, idx) => {
          const due = new Date(today)
          due.setDate(due.getDate() + Math.max(2, (idx + 1) * 2))
          return {
            tempId: `scope-new-${Date.now()}-${idx}`,
            title: String(t.title || `Scope Task #${idx + 1}`).trim(),
            description: String(t.description || '').trim(),
            priority: normalizePriority(t.priority, 'high'),
            category: normalizeCategory(t.category, 'work'),
            estimatedDuration: String(t.estimatedDuration || '1-2 days').trim(),
            dueDate: due.toISOString().split('T')[0]
          }
        })
      : []

    const allowedRisks = ['Low', 'Medium', 'High', 'Critical']
    const rawRisk = String(rawSimulation.riskLevel || 'Medium').trim()
    const riskLevel = allowedRisks.find((r) => r.toLowerCase() === rawRisk.toLowerCase()) || 'Medium'

    const delayDays = Math.max(0, Math.round(Number(rawSimulation.delayDays) || 0))
    const blastRadiusPct = existingTasks.length > 0
      ? Math.round((impactedTasks.length / existingTasks.length) * 100)
      : 0

    const affectedLayers = [...new Set([
      ...impactedTasks.map((t) => t.category),
      ...newTasks.map((t) => t.category)
    ])].filter(Boolean)

    res.json({
      changeRequest: trimmedChange,
      modelUsed,
      riskLevel,
      delayDays,
      blastRadiusPct,
      totalAnalyzed: existingTasks.length,
      affectedLayers,
      executiveSummary: String(
        rawSimulation.executiveSummary ||
          `Analyzed ${existingTasks.length} tasks against your proposed change.`
      ).trim(),
      architecturalTradeoff: String(rawSimulation.architecturalTradeoff || '').trim(),
      impactedTasks,
      newTasks
    })
  } catch (err) {
    console.error('[Scope Simulator] Simulation failed:', err)
    res.status(err.statusCode || 500).json({
      message: err.message || 'Scope simulation failed',
      ...(err.raw ? { raw: err.raw } : {})
    })
  }
})

/**
 * POST /api/scope/apply
 * Commits approved scope updates: flags/re-opens impacted tasks, optionally auto-shifts due dates, and inserts new tasks
 */
router.post('/apply', async (req, res) => {
  try {
    const {
      changeRequest,
      impactedTasks = [],
      newTasks = [],
      shiftDueDates = false,
      delayDays = 0
    } = req.body

    const userId = req.user.id
    const safeChange = String(changeRequest || 'Scope Change').trim()
    const shiftDays = shiftDueDates ? Math.max(0, Math.round(Number(delayDays) || 0)) : 0

    let updatedCount = 0
    let reopenedCount = 0

    // 1. Update user-owned impacted tasks cleanly
    for (const item of impactedTasks) {
      if (!item?.taskId) continue
      const task = await Task.findOne({ _id: item.taskId, user: userId })
      if (!task) continue

      const severityLabel = String(item.severity || 'rework').toUpperCase()
      const reasonText = String(item.reason || 'Impacted by mid-project scope change').trim()
      const warningNote = `\n[Scope "${safeChange}" • ${severityLabel}]: ${reasonText}`

      task.description = task.description ? `${task.description}${warningNote}` : warningNote.trim()

      if (item.severity === 'breaking' && task.status === 'completed') {
        task.status = 'in-progress'
        reopenedCount++
      }

      if (shiftDays > 0 && task.dueDate && task.status !== 'completed') {
        const shifted = new Date(task.dueDate)
        shifted.setDate(shifted.getDate() + shiftDays)
        task.dueDate = shifted
      }

      await task.save()
      updatedCount++
    }

    // 2. Insert selected newly required tasks
    let createdCount = 0
    if (Array.isArray(newTasks) && newTasks.length > 0) {
      const existingCount = await Task.countDocuments({ user: userId })
      const docsToInsert = newTasks.map((t, idx) => ({
        user: userId,
        title: String(t.title || 'Scope Task').trim(),
        description: String(t.description || '').trim(),
        priority: normalizePriority(t.priority, 'high'),
        category: normalizeCategory(t.category, 'work'),
        estimatedDuration: String(t.estimatedDuration || '1-2 days').trim(),
        dueDate: t.dueDate || null,
        order: existingCount + idx + 1,
        status: 'pending'
      }))
      const inserted = await Task.insertMany(docsToInsert)
      createdCount = inserted.length
    }

    // 3. Return refreshed task list so frontend state stays synchronized everywhere
    const updatedTasks = await Task.find({ user: userId }).sort({ createdAt: -1 })

    res.json({
      message: `Scope merged: ${updatedCount} task(s) updated${reopenedCount ? ` (${reopenedCount} re-opened)` : ''}, ${createdCount} new task(s) added.`,
      updatedCount,
      reopenedCount,
      createdCount,
      tasks: updatedTasks
    })
  } catch (err) {
    console.error('[Scope Simulator] Apply failed:', err)
    res.status(500).json({ message: err.message || 'Failed to apply scope changes' })
  }
})

module.exports = router
