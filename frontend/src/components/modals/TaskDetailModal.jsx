import React from 'react'
import { X, Calendar, Edit3, Trash2, Clock, Hourglass, ListOrdered } from 'lucide-react'
import PriorityBadge from '../common/PriorityBadge'
import StatusBadge from '../common/StatusBadge'
import CategoryPill from '../common/CategoryPill'

export const TaskDetailModal = ({ isOpen, onClose, task, onEdit, onDelete, onStatusChange }) => {
  if (!isOpen || !task) return null

  const isOverdue = () => {
    if (!task.dueDate || task.status === 'completed') return false
    const due = new Date(task.dueDate)
    due.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return due < today
  }

  const formatFullDate = (date) => {
    if (!date) return 'No due date set'
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box task-detail-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="task-detail-badges">
            <CategoryPill category={task.category} />
            <PriorityBadge priority={task.priority} />
            {task.order ? (
              <span className="task-order-pill">
                <ListOrdered size={12} />
                <span>Step #{task.order}</span>
              </span>
            ) : null}
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close details">
            <X size={20} />
          </button>
        </div>

        <div className="task-detail-body">
          <h2 className="task-detail-title">{task.title}</h2>

          <div className="task-detail-meta-grid">
            <div className="detail-meta-item">
              <span className="meta-label">Status</span>
              <StatusBadge status={task.status} onChange={(newStatus) => onStatusChange(task, newStatus)} />
            </div>

            <div className="detail-meta-item">
              <span className="meta-label">Due Date</span>
              <div className={`meta-due-val ${isOverdue() ? 'text-overdue' : ''}`}>
                <Calendar size={15} />
                <span>{formatFullDate(task.dueDate)}</span>
                {isOverdue() && <span className="overdue-tag">Overdue</span>}
              </div>
            </div>

            {task.estimatedDuration ? (
              <div className="detail-meta-item">
                <span className="meta-label">Est. Duration</span>
                <div className="meta-date-val">
                  <Hourglass size={15} />
                  <span>{task.estimatedDuration}</span>
                </div>
              </div>
            ) : null}

            <div className="detail-meta-item">
              <span className="meta-label">Created</span>
              <div className="meta-date-val">
                <Clock size={15} />
                <span>{formatFullDate(task.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="task-detail-section">
            <h4 className="section-label">Description</h4>
            <div className="task-detail-desc">
              {task.description ? (
                <p>{task.description}</p>
              ) : (
                <p className="text-muted italic">No detailed description provided for this task.</p>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer detail-footer">
          <button
            type="button"
            className="btn btn-secondary-danger"
            onClick={() => {
              onClose()
              onDelete(task._id)
            }}
          >
            <Trash2 size={16} />
            Delete
          </button>

          <div className="footer-right-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose()
                onEdit(task)
              }}
            >
              <Edit3 size={16} />
              Edit Task
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskDetailModal
