import React from 'react'

const categoryStyles = {
  personal: 'category-personal',
  college: 'category-college',
  work: 'category-work',
  other: 'category-other',
  planning: 'category-planning',
  design: 'category-design',
  frontend: 'category-frontend',
  backend: 'category-backend',
  database: 'category-database',
  testing: 'category-testing',
  deployment: 'category-deployment'
}

export const CategoryPill = ({ category }) => {
  const normalized = (category || 'personal').toLowerCase()
  const displayLabel = normalized.charAt(0).toUpperCase() + normalized.slice(1)
  const styleClass = categoryStyles[normalized] || categoryStyles.work || categoryStyles.personal

  return (
    <span className={`category-pill ${styleClass}`}>
      {displayLabel}
    </span>
  )
}

export default CategoryPill
