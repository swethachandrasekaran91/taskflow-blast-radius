import React from 'react'

export const PriorityBadge = ({ priority }) => {
  const normalized = (priority || 'medium').toLowerCase()
  
  const labels = {
    high: 'High',
    medium: 'Medium',
    low: 'Low'
  }

  return (
    <span className={`priority-badge priority-${normalized}`}>
      <span className="priority-dot" />
      {labels[normalized] || 'Medium'}
    </span>
  )
}

export default PriorityBadge
