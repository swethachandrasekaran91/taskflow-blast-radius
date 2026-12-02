import { useState, useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts'
import {
  CheckCircle2,
  Clock,
  PlayCircle,
  AlertTriangle,
  Plus,
  Calendar,
  TrendingUp,
  Layers,
  ChevronRight,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PriorityBadge from '../components/common/PriorityBadge'
import StatusBadge from '../components/common/StatusBadge'
import CategoryPill from '../components/common/CategoryPill'
import AiProjectTaskGenerator from '../components/ai/AiProjectTaskGenerator'

export const DashboardPage = ({
  tasks,
  onOpenAddTask,
  onStatusChange,
  onViewTask,
  onNavigateToTasks,
  onTasksAdded
}) => {
  const { user } = useAuth()
  const [showAiGenerator, setShowAiGenerator] = useState(true)

  // Today normalized
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  // Dynamic calculations from MongoDB tasks
  const stats = useMemo(() => {
    let pending = 0
    let progress = 0
    let completed = 0
    let overdue = 0

    tasks.forEach((t) => {
      if (t.status === 'completed') {
        completed++
      } else if (t.status === 'in-progress') {
        progress++
      } else {
        pending++
      }

      if (t.dueDate && t.status !== 'completed') {
        const d = new Date(t.dueDate)
        d.setHours(0, 0, 0, 0)
        if (d < today) overdue++
      }
    })

    const total = tasks.length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

    return {
      total,
      pending,
      progress,
      completed,
      overdue,
      completionRate
    }
  }, [tasks, today])

  // Status chart data
  const statusChartData = useMemo(() => {
    return [
      { name: 'Completed', value: stats.completed, color: '#10b981' },
      { name: 'In Progress', value: stats.progress, color: '#f97316' },
      { name: 'Pending', value: stats.pending, color: '#fbbf24' }
    ].filter((item) => item.value > 0 || stats.total === 0)
  }, [stats])

  // Category distribution data
  const categoryChartData = useMemo(() => {
    const counts = { personal: 0, college: 0, work: 0, other: 0 }
    tasks.forEach((t) => {
      const cat = (t.category || 'personal').toLowerCase()
      if (counts[cat] !== undefined) {
        counts[cat]++
      } else {
        counts.other++
      }
    })

    return [
      { category: 'Work', tasks: counts.work, fill: '#f97316' },
      { category: 'College', tasks: counts.college, fill: '#818cf8' },
      { category: 'Personal', tasks: counts.personal, fill: '#34d399' },
      { category: 'Other', tasks: counts.other, fill: '#38bdf8' }
    ]
  }, [tasks])

  // Priority counts
  const priorityStats = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0 }
    tasks.forEach((t) => {
      const p = (t.priority || 'medium').toLowerCase()
      if (counts[p] !== undefined) counts[p]++
    })
    return counts
  }, [tasks])

  // Weekly productivity: activity in the last 7 days based on real task creation/completion
  const weeklyTrendData = useMemo(() => {
    const days = []
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date()
      targetDate.setDate(targetDate.getDate() - i)
      targetDate.setHours(0, 0, 0, 0)

      const nextDay = new Date(targetDate)
      nextDay.setDate(nextDay.getDate() + 1)

      const count = tasks.filter((t) => {
        const cDate = new Date(t.createdAt || Date.now())
        return cDate >= targetDate && cDate < nextDay
      }).length

      days.push({
        day: dayNames[targetDate.getDay()],
        tasks: count
      })
    }
    return days
  }, [tasks])

  // Upcoming deadlines (next 4 tasks with due dates in future or today, sorted earliest first)
  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate && t.status !== 'completed')
      .map((t) => {
        const due = new Date(t.dueDate)
        due.setHours(0, 0, 0, 0)
        const diffTime = due.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return { ...t, diffDays }
      })
      .sort((a, b) => a.diffDays - b.diffDays)
      .slice(0, 4)
  }, [tasks, today])

  // Recent tasks (last 5 created or updated)
  const recentTasks = useMemo(() => {
    return [...tasks].slice(0, 5)
  }, [tasks])

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No due date'
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className="dashboard-view-container">
      {/* 1. Welcome Header Banner */}
      <section className="dashboard-welcome-banner">
        <div className="welcome-banner-content">
          <div className="welcome-meta-row">
            <div className="welcome-date-pill">
              <Calendar size={13} className="welcome-date-icon" />
              <span>{todayFormatted}</span>
            </div>
            <span className="welcome-status-dot-wrap">
              <span className="welcome-status-dot"></span>
              Workspace Active
            </span>
          </div>
          <h2 className="welcome-heading">
            Good day, {user?.name || 'Developer'}
          </h2>
          <p className="welcome-subtext">
            Here is your daily task overview. You have{' '}
            <strong>{stats.pending + stats.progress} active tasks</strong> in progress
            {stats.overdue > 0 ? (
              <span className="overdue-highlight">
                {' '}and {stats.overdue} task{stats.overdue > 1 ? 's' : ''} past due date
              </span>
            ) : (
              ' and zero overdue tasks'
            )}
            .
          </p>
        </div>

        <div className="welcome-banner-actions">
          <div className="banner-velocity-card">
            <div className="banner-velocity-header">
              <span className="banner-velocity-title">Completion Rate</span>
              <span className="banner-velocity-pct">{stats.completionRate}%</span>
            </div>
            <div className="banner-velocity-track">
              <div 
                className="banner-velocity-fill" 
                style={{ width: `${stats.completionRate}%` }} 
              />
            </div>
            <span className="banner-velocity-sub">{stats.completed} of {stats.total} tasks completed</span>
          </div>

          <button
            className={`btn ${showAiGenerator ? 'btn-ai-active' : 'btn-ai-banner'}`}
            onClick={() => setShowAiGenerator((prev) => !prev)}
            title="Toggle AI Project Task Generator on Dashboard"
          >
            <Sparkles size={15} />
            <span>{showAiGenerator ? 'Hide AI Generator' : 'AI Project Generator'}</span>
          </button>
        </div>
      </section>

      {/* 2. Embedded AI Project Task Generator */}
      {showAiGenerator && (
        <section className="dashboard-ai-section">
          <AiProjectTaskGenerator onTasksAdded={onTasksAdded} isEmbedded={true} />
        </section>
      )}

      {/* 3. Key Metrics Summary Grid */}
      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Total Tasks</span>
            <div className="metric-icon-wrap icon-neutral">
              <Layers size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number">{stats.total}</span>
            <span className="metric-subtext">Registered</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Completed</span>
            <div className="metric-icon-wrap icon-success">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-success">{stats.completed}</span>
            <span className="metric-subtext">{stats.completionRate}% of total</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">In Progress</span>
            <div className="metric-icon-wrap icon-info">
              <PlayCircle size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-info">{stats.progress}</span>
            <span className="metric-subtext">Underway</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Pending</span>
            <div className="metric-icon-wrap icon-warning">
              <Clock size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-warning">{stats.pending}</span>
            <span className="metric-subtext">Queued</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Overdue</span>
            <div className="metric-icon-wrap icon-danger">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-danger">{stats.overdue}</span>
            <span className="metric-subtext">{stats.overdue === 0 ? 'All on time' : 'Requires focus'}</span>
          </div>
        </div>
      </section>

      {/* 4. Overall Completion Progress Bar */}
      <section className="progress-card">
        <div className="progress-card-header">
          <div>
            <h3 className="card-section-title">Workspace Completion Rate</h3>
            <p className="card-section-subtitle">
              {stats.completed} of {stats.total} total items completed
            </p>
          </div>
          <div className="progress-badge">
            <span className="progress-percent-val">{stats.completionRate}%</span>
          </div>
        </div>

        <div className="progress-meter-track">
          <div
            className="progress-meter-fill"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </section>

      {/* 5. Analytics & Charts Section */}
      <div className="dashboard-charts-grid">
        {/* Task Status Distribution */}
        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Task Status Distribution</h3>
              <p className="panel-subtitle">Current division of tasks across workflow states</p>
            </div>
          </div>

          <div className="chart-wrapper">
            {stats.total === 0 ? (
              <div className="chart-empty-state">
                <Layers size={32} className="empty-icon" />
                <p>Create tasks to display workflow distribution</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#121216',
                      borderColor: '#2e2e36',
                      borderRadius: '8px',
                      color: '#fafafa',
                      fontSize: '12px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(val) => <span className="chart-legend-text">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Tasks by Category</h3>
              <p className="panel-subtitle">Volume per project area</p>
            </div>
          </div>

          <div className="chart-wrapper">
            {stats.total === 0 ? (
              <div className="chart-empty-state">
                <Layers size={32} className="empty-icon" />
                <p>No category data available yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={categoryChartData}
                  margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222227" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 12, fill: '#a1a1aa' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#a1a1aa' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#121216',
                      borderColor: '#2e2e36',
                      borderRadius: '8px',
                      color: '#fafafa',
                      fontSize: '12px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
                    }}
                    cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                  />
                  <Bar dataKey="tasks" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* 6. Second Row: Weekly Productivity + Priority Overview */}
      <div className="dashboard-charts-grid">
        {/* Weekly Productivity Area Chart */}
        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">7-Day Task Activity</h3>
              <p className="panel-subtitle">Tasks added or updated over the past 7 days</p>
            </div>
            <div className="trend-indicator-pill">
              <TrendingUp size={14} />
              <span>Real-time Velocity</span>
            </div>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={weeklyTrendData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="productivityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222227" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: '#a1a1aa' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#a1a1aa' }}
                  axisLine={false}
                  tickLine={false}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#121216',
                    borderColor: '#2e2e36',
                    borderRadius: '8px',
                    color: '#fafafa',
                    fontSize: '12px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="tasks"
                  name="Tasks Created"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#productivityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Overview */}
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Priority Breakdown</h3>
              <p className="panel-subtitle">Active distribution by urgency tier</p>
            </div>
          </div>

          <div className="priority-bars-container">
            <div className="priority-bar-item">
              <div className="priority-bar-label">
                <span className="priority-tag high-tag">High Priority</span>
                <span className="priority-count-display">{priorityStats.high} task{priorityStats.high !== 1 ? 's' : ''}</span>
              </div>
              <div className="priority-track">
                <div
                  className="priority-fill high-fill"
                  style={{
                    width: stats.total > 0 ? `${(priorityStats.high / stats.total) * 100}%` : '0%'
                  }}
                />
              </div>
            </div>

            <div className="priority-bar-item">
              <div className="priority-bar-label">
                <span className="priority-tag medium-tag">Medium Priority</span>
                <span className="priority-count-display">{priorityStats.medium} task{priorityStats.medium !== 1 ? 's' : ''}</span>
              </div>
              <div className="priority-track">
                <div
                  className="priority-fill medium-fill"
                  style={{
                    width: stats.total > 0 ? `${(priorityStats.medium / stats.total) * 100}%` : '0%'
                  }}
                />
              </div>
            </div>

            <div className="priority-bar-item">
              <div className="priority-bar-label">
                <span className="priority-tag low-tag">Low Priority</span>
                <span className="priority-count-display">{priorityStats.low} task{priorityStats.low !== 1 ? 's' : ''}</span>
              </div>
              <div className="priority-track">
                <div
                  className="priority-fill low-fill"
                  style={{
                    width: stats.total > 0 ? `${(priorityStats.low / stats.total) * 100}%` : '0%'
                  }}
                />
              </div>
            </div>

            <div className="priority-footer-insight">
              <span>
                {priorityStats.high > 0
                  ? `Focus warning: You have ${priorityStats.high} high-priority item(s) pending attention.`
                  : 'Great workload distribution! No excessive high-priority bottlenecks.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Bottom Row: Upcoming Deadlines & Recent Tasks */}
      <div className="dashboard-grid-2col">
        {/* Upcoming Deadlines */}
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Upcoming Deadlines</h3>
              <p className="panel-subtitle">Items requiring nearest completion</p>
            </div>
            <Calendar size={18} className="text-muted" />
          </div>

          <div className="deadlines-list">
            {upcomingDeadlines.length === 0 ? (
              <div className="empty-panel-box">
                <CheckCircle2 size={24} className="text-success" />
                <p>No pressing deadlines scheduled.</p>
              </div>
            ) : (
              upcomingDeadlines.map((task) => {
                const isLate = task.diffDays < 0
                const isDueToday = task.diffDays === 0

                return (
                  <div
                    key={task._id}
                    className={`deadline-item ${isLate ? 'deadline-overdue' : ''}`}
                    onClick={() => onViewTask(task)}
                  >
                    <div className="deadline-item-left">
                      <span className="deadline-title">{task.title}</span>
                      <div className="deadline-meta">
                        <CategoryPill category={task.category} />
                        <span className="deadline-date-text">
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>

                    <div className="deadline-badge-wrap">
                      {isLate ? (
                        <span className="badge-countdown badge-late">
                          {Math.abs(task.diffDays)}d overdue
                        </span>
                      ) : isDueToday ? (
                        <span className="badge-countdown badge-today">Due today</span>
                      ) : (
                        <span className="badge-countdown">
                          In {task.diffDays} day{task.diffDays > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Recent Tasks</h3>
              <p className="panel-subtitle">Latest activity in your workspace</p>
            </div>
            <button
              className="btn-link view-all-link"
              onClick={onNavigateToTasks}
            >
              <span>View All</span>
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="recent-tasks-list">
            {recentTasks.length === 0 ? (
              <div className="empty-panel-box">
                <Layers size={24} className="text-muted" />
                <p>No tasks found in your workspace.</p>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={onOpenAddTask}
                >
                  + Create your first task
                </button>
              </div>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task._id}
                  className="recent-task-row"
                  onClick={() => onViewTask(task)}
                >
                  <div className="recent-task-info">
                    <span className="recent-task-title">{task.title}</span>
                    <div className="recent-task-tags">
                      <CategoryPill category={task.category} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>

                  <div
                    className="recent-task-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <StatusBadge
                      status={task.status}
                      onChange={(newStatus) => onStatusChange(task, newStatus)}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
