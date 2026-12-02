import { useState, useMemo } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon
} from 'lucide-react'
import PriorityBadge from '../components/common/PriorityBadge'
import CategoryPill from '../components/common/CategoryPill'

export const CalendarPage = ({
  tasks,
  onOpenAddTaskWithDate,
  onViewTask
}) => {
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  // Days in month calculation
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay() // 0 = Sun
    const totalDays = new Date(year, month + 1, 0).getDate()
    const prevMonthTotalDays = new Date(year, month, 0).getDate()

    const days = []

    // Previous month padding days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        dayNumber: prevMonthTotalDays - i,
        monthOffset: -1,
        date: new Date(year, month - 1, prevMonthTotalDays - i)
      })
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        dayNumber: i,
        monthOffset: 0,
        date: new Date(year, month, i)
      })
    }

    // Next month padding days to complete 35 or 42 grid cells
    const remaining = (7 - (days.length % 7)) % 7
    for (let i = 1; i <= remaining; i++) {
      days.push({
        dayNumber: i,
        monthOffset: 1,
        date: new Date(year, month + 1, i)
      })
    }

    return days
  }, [year, month])

  // Map tasks to dates: key is YYYY-MM-DD
  const tasksByDate = useMemo(() => {
    const map = {}
    tasks.forEach((t) => {
      if (!t.dueDate) return
      const d = new Date(t.dueDate)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      if (!map[key]) map[key] = []
      map[key].push(t)
    })
    return map
  }, [tasks])

  // Upcoming deadlines sidebar (tasks with due dates in future or today, sorted)
  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate && t.status !== 'completed')
      .map((t) => {
        const d = new Date(t.dueDate)
        d.setHours(0, 0, 0, 0)
        const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        return { ...t, diffDays }
      })
      .sort((a, b) => a.diffDays - b.diffDays)
      .slice(0, 6)
  }, [tasks, today])

  const getDateKey = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  const isSameDay = (d1, d2) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    )
  }

  return (
    <div className="calendar-page-layout">
      {/* Main Calendar View */}
      <div className="calendar-main-pane">
        <div className="calendar-header-toolbar">
          <div className="calendar-month-selector">
            <h2 className="calendar-month-title">
              {monthNames[month]} {year}
            </h2>
            <div className="month-nav-group">
              <button
                className="month-nav-btn"
                onClick={prevMonth}
                aria-label="Previous Month"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="btn btn-secondary btn-sm today-btn"
                onClick={goToToday}
              >
                Today
              </button>
              <button
                className="month-nav-btn"
                onClick={nextMonth}
                aria-label="Next Month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="calendar-legend-pills">
            <span className="legend-chip">
              <span className="priority-dot priority-high-dot" />
              High
            </span>
            <span className="legend-chip">
              <span className="priority-dot priority-medium-dot" />
              Medium
            </span>
            <span className="legend-chip">
              <span className="priority-dot priority-low-dot" />
              Low
            </span>
          </div>
        </div>

        {/* Days of week header */}
        <div className="calendar-grid-header">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="calendar-day-name">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days grid */}
        <div className="calendar-days-grid">
          {calendarDays.map((cell, idx) => {
            const dateKey = getDateKey(cell.date)
            const dayTasks = tasksByDate[dateKey] || []
            const isToday = isSameDay(cell.date, today)
            const isCurrentMonth = cell.monthOffset === 0

            return (
              <div
                key={idx}
                className={`calendar-day-cell ${
                  !isCurrentMonth ? 'day-other-month' : ''
                } ${isToday ? 'day-is-today' : ''}`}
                onClick={() => {
                  if (onOpenAddTaskWithDate) {
                    onOpenAddTaskWithDate(dateKey)
                  }
                }}
              >
                <div className="day-cell-top">
                  <span className={`day-number ${isToday ? 'today-pill' : ''}`}>
                    {cell.dayNumber}
                  </span>
                  {dayTasks.length > 0 && (
                    <span className="day-task-count">
                      {dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="day-tasks-container">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div
                      key={task._id}
                      className={`calendar-task-chip chip-priority-${task.priority || 'medium'} ${
                        task.status === 'completed' ? 'chip-completed' : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onViewTask(task)
                      }}
                      title={`${task.title} (${task.priority || 'medium'} priority)`}
                    >
                      <span className="chip-bullet" />
                      <span className="chip-text">{task.title}</span>
                    </div>
                  ))}

                  {dayTasks.length > 3 && (
                    <span className="more-tasks-indicator">
                      +{dayTasks.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Side Pane: Upcoming Deadlines */}
      <aside className="calendar-sidebar-pane">
        <div className="calendar-sidebar-header">
          <h3 className="pane-title">Upcoming Schedule</h3>
          <p className="pane-subtitle">Nearest pending deliverables</p>
        </div>

        <div className="calendar-schedule-list">
          {upcomingDeadlines.length === 0 ? (
            <div className="empty-panel-box">
              <CalendarIcon size={24} className="text-muted" />
              <p>No scheduled tasks on your horizon.</p>
            </div>
          ) : (
            upcomingDeadlines.map((task) => {
              const isLate = task.diffDays < 0
              const isToday = task.diffDays === 0

              return (
                <div
                  key={task._id}
                  className={`schedule-card ${isLate ? 'schedule-card-overdue' : ''}`}
                  onClick={() => onViewTask(task)}
                >
                  <div className="schedule-card-header">
                    <CategoryPill category={task.category} />
                    {isLate ? (
                      <span className="badge-countdown badge-late">
                        {Math.abs(task.diffDays)}d overdue
                      </span>
                    ) : isToday ? (
                      <span className="badge-countdown badge-today">Due today</span>
                    ) : (
                      <span className="badge-countdown">
                        In {task.diffDays}d
                      </span>
                    )}
                  </div>

                  <h4 className="schedule-card-title">{task.title}</h4>

                  <div className="schedule-card-footer">
                    <PriorityBadge priority={task.priority} />
                    <span className="schedule-date-text">
                      {new Date(task.dueDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </aside>
    </div>
  )
}

export default CalendarPage
