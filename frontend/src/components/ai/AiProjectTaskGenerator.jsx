import { useState } from 'react'
import {
  Sparkles,
  ArrowRight,
  Check,
  CheckCheck,
  Edit2,
  Trash2,
  Clock,
  AlertCircle,
  Plus,
  Loader2,
  ListOrdered,
  Calendar,
  Save,
  RotateCcw,
  CheckCircle2,
  Zap
} from 'lucide-react'
import client from '../../api/client'
import PriorityBadge from '../common/PriorityBadge'
import CategoryPill from '../common/CategoryPill'
import BrandLogo from '../common/BrandLogo'

const EXAMPLE_PROJECTS = [
  'Student Management System',
  'E-commerce Website',
  'Hospital Management System',
  'Online Food Delivery Application',
  'Library Management System'
]

export const AiProjectTaskGenerator = ({ onTasksAdded, isEmbedded = false }) => {
  const [projectTitle, setProjectTitle] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatedTasks, setGeneratedTasks] = useState([])
  const [selectedTaskIds, setSelectedTaskIds] = useState(new Set())
  const [activeProject, setActiveProject] = useState('')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [saving, setSaving] = useState(false)

  // In-line editing state for a task
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'work',
    estimatedDuration: '',
    order: 1
  })

  // Handle generating tasks with AI
  const handleGenerate = async (titleToUse) => {
    const title = (titleToUse || projectTitle).trim()
    if (!title) {
      setError('Please enter a project title (e.g. Student Management System).')
      return
    }

    setGenerating(true)
    setError('')
    setSuccessMessage('')
    setEditingTaskId(null)

    try {
      const response = await client.post('/ai/generate-tasks', {
        projectTitle: title
      })

      if (response.data && Array.isArray(response.data.tasks)) {
        const tasks = response.data.tasks
        setGeneratedTasks(tasks)
        setActiveProject(title)
        // Select all tasks by default for convenient 1-click addition
        setSelectedTaskIds(new Set(tasks.map((t) => t.id)))
        setSuccessMessage(`AI generated ${tasks.length} tailored tasks for "${title}". Review and select the tasks you want to add to your dashboard.`)
      } else {
        throw new Error('Received unexpected response format from AI task generator.')
      }
    } catch (err) {
      console.error('Failed to generate tasks:', err)
      const msg = err.response?.data?.message || err.message || 'Failed to generate tasks. Please check your Gemini API key in backend/.env.'
      setError(msg)
    } finally {
      setGenerating(false)
    }
  }

  // Toggle selection for an individual task
  const toggleSelectTask = (taskId) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev)
      if (next.has(taskId)) {
        next.delete(taskId)
      } else {
        next.add(taskId)
      }
      return next
    })
  }

  // Select all or deselect all
  const handleToggleSelectAll = () => {
    if (selectedTaskIds.size === generatedTasks.length) {
      setSelectedTaskIds(new Set())
    } else {
      setSelectedTaskIds(new Set(generatedTasks.map((t) => t.id)))
    }
  }

  // Start inline editing
  const handleStartEdit = (task) => {
    setEditingTaskId(task.id)
    setEditFormData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category,
      estimatedDuration: task.estimatedDuration || '',
      order: task.order || 1
    })
  }

  // Save inline edit
  const handleSaveEdit = (taskId) => {
    if (!editFormData.title.trim()) return

    setGeneratedTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            title: editFormData.title.trim(),
            description: editFormData.description.trim(),
            priority: editFormData.priority,
            category: editFormData.category,
            estimatedDuration: editFormData.estimatedDuration.trim(),
            order: Number(editFormData.order) || t.order
          }
        }
        return t
      })
    )
    setEditingTaskId(null)
  }

  // Cancel inline edit
  const handleCancelEdit = () => {
    setEditingTaskId(null)
  }

  // Delete a generated task from preview list
  const handleDeleteGeneratedTask = (taskId) => {
    setGeneratedTasks((prev) => prev.filter((t) => t.id !== taskId))
    setSelectedTaskIds((prev) => {
      const next = new Set(prev)
      next.delete(taskId)
      return next
    })
  }

  // Save approved tasks into existing MongoDB database via existing APIs
  const handleSaveTasksToDashboard = async (saveAll = false) => {
    const tasksToSave = saveAll
      ? generatedTasks
      : generatedTasks.filter((t) => selectedTaskIds.has(t.id))

    if (tasksToSave.length === 0) {
      setError('Please select at least one task to add to your dashboard.')
      return
    }

    setSaving(true)
    setError('')
    setSuccessMessage('')

    try {
      // Save approved tasks into existing MongoDB database using existing API POST /api/tasks
      // We save sequentially or with Promise.all to ensure data integrity
      const savedTasks = []
      for (const t of tasksToSave) {
        const payload = {
          title: t.title,
          description: t.description,
          priority: t.priority,
          category: t.category,
          status: 'pending',
          dueDate: t.dueDate || null,
          estimatedDuration: t.estimatedDuration || '',
          order: t.order || 1
        }
        const res = await client.post('/tasks', payload)
        savedTasks.push(res.data)
      }

      setSuccessMessage(`🎉 Successfully added ${savedTasks.length} task${savedTasks.length > 1 ? 's' : ''} to your MongoDB dashboard!`)

      // Notify parent to refresh workspace tasks
      if (onTasksAdded) {
        await onTasksAdded()
      }

      // Remove saved tasks from preview or reset
      if (saveAll || selectedTaskIds.size === generatedTasks.length) {
        setGeneratedTasks([])
        setSelectedTaskIds(new Set())
      } else {
        const remaining = generatedTasks.filter((t) => !selectedTaskIds.has(t.id))
        setGeneratedTasks(remaining)
        setSelectedTaskIds(new Set())
      }
    } catch (err) {
      console.error('Failed to save tasks to database:', err)
      setError(err.response?.data?.message || 'Failed to save tasks to MongoDB. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`ai-task-generator-container ${isEmbedded ? 'is-embedded' : 'is-standalone'}`}>
      {/* Header Card */}
      <div className="ai-gen-header-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <BrandLogo size={40} subtitle="ROADMAP ENGINE" />
          <div className="ai-gen-badge">
            <Sparkles size={14} className="sparkle-glow-icon" />
            <span>GEMINI AI AGENT</span>
          </div>
        </div>

        <h2 className="ai-gen-title">AI Project Task Generator</h2>
        <p className="ai-gen-subtitle">
          Enter any software project title to have AI automatically deconstruct its architecture, requirements, database schemas, and generate an actionable development roadmap directly into your dashboard.
        </p>

        {/* Input & Action Bar */}
        <div className="ai-gen-input-row">
          <div className="ai-input-wrap">
            <Zap size={18} className="ai-input-icon" />
            <input
              type="text"
              className="ai-project-input"
              placeholder="e.g. Student Management System, E-commerce Website, Hospital Management System..."
              value={projectTitle}
              onChange={(e) => {
                setProjectTitle(e.target.value)
                if (error) setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !generating) {
                  handleGenerate()
                }
              }}
              disabled={generating || saving}
            />
          </div>

          <button
            className="btn btn-primary btn-ai-generate"
            onClick={() => handleGenerate()}
            disabled={generating || saving || !projectTitle.trim()}
          >
            {generating ? (
              <>
                <Loader2 size={17} className="btn-spinner" />
                <span>Analyzing & Generating...</span>
              </>
            ) : (
              <>
                <Sparkles size={17} />
                <span>Generate Tasks with AI</span>
              </>
            )}
          </button>
        </div>

        {/* Example Quick-Click Chips */}
        <div className="ai-example-chips-wrap">
          <span className="chips-label">Try example project:</span>
          <div className="chips-list">
            {EXAMPLE_PROJECTS.map((title) => (
              <button
                key={title}
                type="button"
                className={`example-chip ${projectTitle === title ? 'chip-active' : ''}`}
                onClick={() => {
                  setProjectTitle(title)
                  handleGenerate(title)
                }}
                disabled={generating || saving}
              >
                <span>{title}</span>
                <ArrowRight size={12} className="chip-arrow" />
              </button>
            ))}
          </div>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="ai-status-alert alert-error">
            <AlertCircle size={18} />
            <div className="alert-content">
              <strong>Generation Notice:</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="ai-status-alert alert-success">
            <CheckCircle2 size={18} />
            <div className="alert-content">
              <p>{successMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* Generated Tasks Workspace */}
      {generatedTasks.length > 0 && (
        <div className="ai-tasks-workspace">
          {/* Toolbar */}
          <div className="ai-workspace-toolbar">
            <div className="toolbar-left">
              <button
                type="button"
                className="btn-select-all"
                onClick={handleToggleSelectAll}
                disabled={saving}
              >
                {selectedTaskIds.size === generatedTasks.length ? (
                  <CheckCheck size={16} className="text-primary" />
                ) : (
                  <Check size={16} />
                )}
                <span>
                  {selectedTaskIds.size === generatedTasks.length
                    ? 'Deselect All'
                    : 'Select All'}
                </span>
              </button>

              <span className="selected-count-badge">
                {selectedTaskIds.size} of {generatedTasks.length} tasks selected
              </span>

              {activeProject && (
                <span className="active-project-tag">
                  Roadmap for: <strong>{activeProject}</strong>
                </span>
              )}
            </div>

            <div className="toolbar-right">
              {selectedTaskIds.size > 0 && selectedTaskIds.size < generatedTasks.length && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleSaveTasksToDashboard(false)}
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 size={15} className="btn-spinner" />
                  ) : (
                    <Plus size={15} />
                  )}
                  <span>Add Selected ({selectedTaskIds.size}) to Dashboard</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-primary btn-save-all"
                onClick={() => handleSaveTasksToDashboard(true)}
                disabled={saving || generatedTasks.length === 0}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="btn-spinner" />
                    <span>Saving to MongoDB...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Add All ({generatedTasks.length}) Tasks to My Dashboard</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Task Cards Grid / List */}
          <div className="ai-task-cards-list">
            {generatedTasks.map((task) => {
              const isSelected = selectedTaskIds.has(task.id)
              const isEditing = editingTaskId === task.id

              if (isEditing) {
                return (
                  <div key={task.id} className="ai-task-card is-editing-card">
                    <div className="card-edit-header">
                      <span className="step-badge">Step #{editFormData.order}</span>
                      <span className="edit-mode-label">Editing Task</span>
                    </div>

                    <div className="edit-form-fields">
                      <div className="edit-field-group">
                        <label className="edit-label">Task Title</label>
                        <input
                          type="text"
                          className="edit-input"
                          value={editFormData.title}
                          onChange={(e) =>
                            setEditFormData((prev) => ({ ...prev, title: e.target.value }))
                          }
                          autoFocus
                        />
                      </div>

                      <div className="edit-field-group">
                        <label className="edit-label">Description & Implementation Details</label>
                        <textarea
                          className="edit-textarea"
                          rows={3}
                          value={editFormData.description}
                          onChange={(e) =>
                            setEditFormData((prev) => ({ ...prev, description: e.target.value }))
                          }
                        />
                      </div>

                      <div className="edit-fields-row">
                        <div className="edit-field-group">
                          <label className="edit-label">Priority</label>
                          <select
                            className="edit-select"
                            value={editFormData.priority}
                            onChange={(e) =>
                              setEditFormData((prev) => ({ ...prev, priority: e.target.value }))
                            }
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>

                        <div className="edit-field-group">
                          <label className="edit-label">Category</label>
                          <select
                            className="edit-select"
                            value={editFormData.category}
                            onChange={(e) =>
                              setEditFormData((prev) => ({ ...prev, category: e.target.value }))
                            }
                          >
                            <option value="planning">Planning</option>
                            <option value="design">Design</option>
                            <option value="database">Database</option>
                            <option value="backend">Backend</option>
                            <option value="frontend">Frontend</option>
                            <option value="testing">Testing</option>
                            <option value="deployment">Deployment</option>
                            <option value="work">Work</option>
                            <option value="personal">Personal</option>
                            <option value="college">College</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div className="edit-field-group">
                          <label className="edit-label">Estimated Duration</label>
                          <input
                            type="text"
                            className="edit-input"
                            value={editFormData.estimatedDuration}
                            placeholder="e.g. 2-3 days"
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                estimatedDuration: e.target.value
                              }))
                            }
                          />
                        </div>

                        <div className="edit-field-group">
                          <label className="edit-label">Dev Order #</label>
                          <input
                            type="number"
                            min="1"
                            className="edit-input edit-order-input"
                            value={editFormData.order}
                            onChange={(e) =>
                              setEditFormData((prev) => ({ ...prev, order: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="card-edit-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleSaveEdit(task.id)}
                      >
                        <Save size={14} />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                )
              }

              return (
                <div
                  key={task.id}
                  className={`ai-task-card ${isSelected ? 'card-selected' : ''}`}
                  onClick={() => toggleSelectTask(task.id)}
                >
                  {/* Left Selection Checkbox */}
                  <div
                    className="task-select-col"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleSelectTask(task.id)
                    }}
                  >
                    <div className={`custom-checkbox ${isSelected ? 'checked' : ''}`}>
                      {isSelected && <Check size={13} />}
                    </div>
                  </div>

                  {/* Main Task Content */}
                  <div className="task-main-col">
                    <div className="task-meta-top">
                      <span className="task-step-tag">
                        <ListOrdered size={12} />
                        <span>Step #{task.order}</span>
                      </span>

                      <CategoryPill category={task.category} />
                      <PriorityBadge priority={task.priority} />

                      {task.estimatedDuration && (
                        <span className="task-duration-tag">
                          <Clock size={12} />
                          <span>{task.estimatedDuration}</span>
                        </span>
                      )}

                      {task.dueDate && (
                        <span className="task-due-tag">
                          <Calendar size={12} />
                          <span>Est. Target: {task.dueDate}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="task-card-title">{task.title}</h3>
                    <p className="task-card-desc">{task.description}</p>
                  </div>

                  {/* Right Actions */}
                  <div
                    className="task-action-col"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="card-action-btn"
                      title="Edit this generated task"
                      onClick={() => handleStartEdit(task)}
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="card-action-btn btn-delete"
                      title="Remove task from list"
                      onClick={() => handleDeleteGeneratedTask(task.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Bottom Summary & Quick Save Bar */}
          <div className="ai-workspace-bottom-bar">
            <div className="bottom-bar-info">
              <span>Ready to synchronize with your active workspace?</span>
              <p>Approved tasks will be saved directly into your MongoDB database.</p>
            </div>

            <div className="bottom-bar-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setGeneratedTasks([])
                  setSelectedTaskIds(new Set())
                  setError('')
                  setSuccessMessage('')
                }}
                disabled={saving}
              >
                <RotateCcw size={15} />
                <span>Clear List</span>
              </button>

              <button
                type="button"
                className="btn btn-primary btn-save-all-bottom"
                onClick={() => handleSaveTasksToDashboard(true)}
                disabled={saving || generatedTasks.length === 0}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="btn-spinner" />
                    <span>Saving to MongoDB...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Add All ({generatedTasks.length}) Tasks to My Dashboard</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AiProjectTaskGenerator
