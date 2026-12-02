import { useState, useMemo, useCallback } from 'react'
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Layers,
  LayoutList,
  LayoutGrid,
  AlertTriangle
} from 'lucide-react'
import PriorityBadge from '../components/common/PriorityBadge'
import StatusBadge from '../components/common/StatusBadge'
import CategoryPill from '../components/common/CategoryPill'
import ScopeSimulator from '../components/ai/ScopeSimulator'

export const TasksPage = ({
  tasks,
  loading,
  onOpenAddTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onViewTask,
  onRoadmapMerged
}) => {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('createdAt_desc') // 'dueDate_asc', 'dueDate_desc', 'priority_desc', 'createdAt_desc', 'title_asc'
  const [viewMode, setViewMode] = useState('table') // 'table' or 'grid'
  const [impactedTasks, setImpactedTasks] = useState([])

  const handleSimulationChange = useCallback((list) => {
    setImpactedTasks(list || [])
  }, [])

  // Fast lookup map: { [taskId]: { severity, reason } }
  const impactedMap = useMemo(() => {
    const map = {}
    impactedTasks.forEach((item) => {
      map[item.taskId] = item
    })
    return map
  }, [impactedTasks])

  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let result = tasks.filter((task) => {
      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        task.title?.toLowerCase().includes(q) ||
        task.description?.toLowerCase().includes(q)

      const matchesStatus =
        statusFilter === 'all' || task.status === statusFilter

      const matchesPriority =
        priorityFilter === 'all' || task.priority === priorityFilter

      const matchesCategory =
        categoryFilter === 'all' || (task.category || 'personal') === categoryFilter

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory
    })

    // Sorting
    const priorityWeights = { high: 3, medium: 2, low: 1 }

    result.sort((a, b) => {
      if (sortBy === 'dueDate_asc') {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate) - new Date(b.dueDate)
      }
      if (sortBy === 'dueDate_desc') {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(b.dueDate) - new Date(a.dueDate)
      }
      if (sortBy === 'priority_desc') {
        const wa = priorityWeights[a.priority] || 2
        const wb = priorityWeights[b.priority] || 2
        return wb - wa
      }
      if (sortBy === 'title_asc') {
        return (a.title || '').localeCompare(b.title || '')
      }
      // default: createdAt_desc
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    })

    return result
  }, [tasks, search, statusFilter, priorityFilter, categoryFilter, sortBy])

  const formatDate = (date) => {
    if (!date) return 'No due date'
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const isOverdue = (task) => {
    if (!task.dueDate || task.status === 'completed') return false
    const d = new Date(task.dueDate)
    d.setHours(0, 0, 0, 0)
    return d < today
  }

  return (
    <div className="tasks-page-container">
      {/* Top Action Bar */}
      <div className="tasks-action-bar">
        <div className="tasks-search-wrap">
          <Search size={16} className="search-icon-left" />
          <input
            type="search"
            className="tasks-search-input"
            placeholder="Search by title, description or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="search-clear-btn"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="tasks-actions-right">
          <div className="view-mode-toggle">
            <button
              className={`view-mode-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table view"
            >
              <LayoutList size={16} />
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Card view"
            >
              <LayoutGrid size={16} />
            </button>
          </div>

          <button className="btn btn-primary" onClick={onOpenAddTask}>
            <Plus size={16} />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Filter and Sort Ribbon */}
      <div className="tasks-filter-ribbon">
        <div className="filter-group-item">
          <label className="filter-label">Status</label>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="filter-group-item">
          <label className="filter-label">Priority</label>
          <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="filter-group-item">
          <label className="filter-label">Category</label>
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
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

        <div className="filter-group-item">
          <label className="filter-label">Sort By</label>
          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAt_desc">Recently Created</option>
            <option value="dueDate_asc">Due Date: Earliest First</option>
            <option value="dueDate_desc">Due Date: Latest First</option>
            <option value="priority_desc">Priority: High to Low</option>
            <option value="title_asc">Title: A to Z</option>
          </select>
        </div>

        {(search || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all') && (
          <button
            className="btn-link reset-filters-btn"
            onClick={() => {
              setSearch('')
              setStatusFilter('all')
              setPriorityFilter('all')
              setCategoryFilter('all')
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* What-If Scope Creep & Blast Radius Simulator */}
      <ScopeSimulator
        taskCount={tasks.length}
        defaultExpanded={true}
        onSimulationChange={handleSimulationChange}
        onRoadmapMerged={(updatedTasks) => {
          if (onRoadmapMerged && Array.isArray(updatedTasks)) {
            onRoadmapMerged(updatedTasks)
          }
        }}
      />

      {/* Main Task List / Table */}
      {loading ? (
        <div className="empty-panel-box loading-state">
          <div className="loading-spinner-ring" />
          <p>Loading your workspace tasks...</p>
        </div>
      ) : filteredAndSortedTasks.length === 0 ? (
        <div className="empty-tasks-card">
          <div className="empty-tasks-icon-wrap">
            <Layers size={36} />
          </div>
          <h3 className="empty-tasks-title">No tasks found</h3>
          <p className="empty-tasks-subtext">
            {tasks.length === 0
              ? 'You have not added any tasks to your workspace yet.'
              : 'No tasks match the selected search keywords and filter criteria.'}
          </p>
          <div className="empty-tasks-action">
            {tasks.length === 0 ? (
              <button className="btn btn-primary" onClick={onOpenAddTask}>
                <Plus size={16} />
                <span>Create your first task</span>
              </button>
            ) : (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                  setPriorityFilter('all')
                  setCategoryFilter('all')
                }}
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="table-card">
          <div className="table-responsive">
            <table className="saas-table">
              <thead>
                <tr>
                  <th style={{ width: '38%' }}>Task Details</th>
                  <th style={{ width: '13%' }}>Category</th>
                  <th style={{ width: '13%' }}>Priority</th>
                  <th style={{ width: '16%' }}>Due Date</th>
                  <th style={{ width: '12%' }}>Status</th>
                  <th style={{ width: '8%', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedTasks.map((task) => {
                  const impact = impactedMap[task._id]
                  const impactClass = impact
                    ? impact.severity === 'breaking'
                      ? 'row-impact-breaking'
                      : 'row-impact-rework'
                    : ''

                  return (
                    <tr
                      key={task._id}
                      className={`saas-table-row ${impactClass}`}
                      onClick={() => onViewTask(task)}
                    >
                      <td>
                        <div className="task-title-cell">
                          <span className="task-row-title">{task.title}</span>
                          {task.description && (
                            <span className="task-row-desc">{task.description}</span>
                          )}
                          {impact && (
                            <div
                              className={`task-blast-warning ${
                                impact.severity === 'breaking' ? 'blast-breaking' : 'blast-rework'
                              }`}
                            >
                              <AlertTriangle size={13} />
                              <span>
                                <strong>{impact.severity.toUpperCase()}:</strong> {impact.reason}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td>
                        <CategoryPill category={task.category} />
                      </td>

                      <td>
                        <PriorityBadge priority={task.priority} />
                      </td>

                      <td>
                        <div
                          className={`due-date-cell ${
                            isOverdue(task) ? 'date-is-overdue' : ''
                          }`}
                        >
                          <Calendar size={14} />
                          <span>{formatDate(task.dueDate)}</span>
                          {isOverdue(task) && (
                            <span className="overdue-mini-tag">Overdue</span>
                          )}
                        </div>
                      </td>

                      <td onClick={(e) => e.stopPropagation()}>
                        <StatusBadge
                          status={task.status}
                          onChange={(newStatus) => onStatusChange(task, newStatus)}
                        />
                      </td>

                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div className="row-action-buttons">
                          <button
                            className="table-icon-btn edit-icon-btn"
                            title="Edit Task"
                            onClick={() => onEditTask(task)}
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="table-icon-btn delete-icon-btn"
                            title="Delete Task"
                            onClick={() => onDeleteTask(task._id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="table-pagination-footer">
            <span className="table-count-text">
              Showing <strong>{filteredAndSortedTasks.length}</strong> of{' '}
              <strong>{tasks.length}</strong> tasks
            </span>
          </div>
        </div>
      ) : (
        /* GRID / CARDS VIEW */
        <div className="tasks-grid-view">
          {filteredAndSortedTasks.map((task) => {
            const impact = impactedMap[task._id]
            const impactCardClass = impact
              ? impact.severity === 'breaking'
                ? 'card-impact-breaking'
                : 'card-impact-rework'
              : ''

            return (
              <div
                key={task._id}
                className={`task-grid-card ${impactCardClass}`}
                onClick={() => onViewTask(task)}
              >
                <div className="grid-card-top">
                  <CategoryPill category={task.category} />
                  <PriorityBadge priority={task.priority} />
                </div>

                <h4 className="grid-card-title">{task.title}</h4>

                {task.description && (
                  <p className="grid-card-desc">{task.description}</p>
                )}

                {impact && (
                  <div
                    className={`task-blast-warning ${
                      impact.severity === 'breaking' ? 'blast-breaking' : 'blast-rework'
                    }`}
                  >
                    <AlertTriangle size={13} />
                    <span>
                      <strong>{impact.severity.toUpperCase()}:</strong> {impact.reason}
                    </span>
                  </div>
                )}

                <div className="grid-card-meta">
                  <div
                    className={`grid-card-date ${
                      isOverdue(task) ? 'date-is-overdue' : ''
                    }`}
                  >
                    <Calendar size={13} />
                    <span>{formatDate(task.dueDate)}</span>
                  </div>

                  <div onClick={(e) => e.stopPropagation()}>
                    <StatusBadge
                      status={task.status}
                      onChange={(newStatus) => onStatusChange(task, newStatus)}
                    />
                  </div>
                </div>

                <div
                  className="grid-card-footer"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="grid-action-btn"
                    onClick={() => onEditTask(task)}
                  >
                    <Edit2 size={14} />
                    <span>Edit</span>
                  </button>
                  <button
                    className="grid-action-btn btn-danger-text"
                    onClick={() => onDeleteTask(task._id)}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default TasksPage
