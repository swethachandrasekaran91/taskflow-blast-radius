import { useState, useEffect } from 'react'
import { X, AlertCircle } from 'lucide-react'

export const TaskModal = ({ isOpen, onClose, onSave, task = null, initialDueDate = '' }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    category: 'work',
    dueDate: '',
    estimatedDuration: '',
    order: 1
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        status: task.status || 'pending',
        category: task.category || 'work',
        dueDate: task.dueDate
          ? new Date(task.dueDate).toISOString().split('T')[0]
          : '',
        estimatedDuration: task.estimatedDuration || '',
        order: task.order !== undefined ? task.order : 1
      })
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
        category: 'work',
        dueDate: initialDueDate || '',
        estimatedDuration: '',
        order: 1
      })
    }
    setError('')
  }, [task, initialDueDate, isOpen])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (name === 'title' && error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      setError('Please provide a task title.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onSave({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate ? formData.dueDate : null,
        estimatedDuration: formData.estimatedDuration ? formData.estimatedDuration.trim() : ''
      })
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box task-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">
              {task ? 'EDIT EXISTING TASK' : 'NEW WORKSPACE ITEM'}
            </span>
            <h2 className="modal-title">
              {task ? 'Update Task Details' : 'Create New Task'}
            </h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="form-alert form-alert-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="task-title" className="form-label">
              Task Title <span className="required">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              name="title"
              className="form-input"
              placeholder="e.g. Prepare Quarter End Review Slides"
              value={formData.title}
              onChange={handleChange}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-desc" className="form-label">
              Description <span className="optional">(optional)</span>
            </label>
            <textarea
              id="task-desc"
              name="description"
              className="form-textarea"
              rows={3}
              placeholder="Add key objectives, links, or sub-tasks..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="task-priority" className="form-label">
                Priority
              </label>
              <select
                id="task-priority"
                name="priority"
                className="form-select"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-status" className="form-label">
                Status
              </label>
              <select
                id="task-status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="task-category" className="form-label">
                Category
              </label>
              <select
                id="task-category"
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="work">Work</option>
                <option value="planning">Planning</option>
                <option value="design">Design</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="database">Database</option>
                <option value="testing">Testing</option>
                <option value="deployment">Deployment</option>
                <option value="personal">Personal</option>
                <option value="college">College</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-duration" className="form-label">
                Estimated Duration <span className="optional">(e.g. 2-3 days)</span>
              </label>
              <input
                id="task-duration"
                type="text"
                name="estimatedDuration"
                className="form-input"
                placeholder="e.g. 3 days"
                value={formData.estimatedDuration}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="task-due" className="form-label">
              Due Date
            </label>
            <input
              id="task-due"
              type="date"
              name="dueDate"
              className="form-input"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskModal
