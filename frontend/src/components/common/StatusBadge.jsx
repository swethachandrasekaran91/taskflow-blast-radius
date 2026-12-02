import React from 'react'

const statusConfigs = {
  pending: {
    label: 'Pending',
    className: 'status-pending'
  },
  'in-progress': {
    label: 'In Progress',
    className: 'status-inprogress'
  },
  completed: {
    label: 'Completed',
    className: 'status-completed'
  }
}

export const StatusBadge = ({ status, onChange }) => {
  const normalized = (status || 'pending').toLowerCase()
  const config = statusConfigs[normalized] || statusConfigs.pending

  if (onChange) {
    return (
      <div className={`status-select-wrap ${config.className}`}>
        <select
          value={normalized}
          onChange={(e) => onChange(e.target.value)}
          className="status-dropdown"
          aria-label="Change status"
        >
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    )
  }

  return (
    <span className={`status-badge ${config.className}`}>
      {config.label}
    </span>
  )
}

export default StatusBadge
