import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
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
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Award,
  Zap,
  Target
} from 'lucide-react'
import PriorityBadge from '../components/common/PriorityBadge'
import CategoryPill from '../components/common/CategoryPill'

export const AnalyticsPage = ({ tasks, onViewTask }) => {
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  // Comprehensive Metrics Calculation
  const analytics = useMemo(() => {
    let completed = 0
    let inProgress = 0
    let pending = 0
    let overdue = 0
    let completedOnTime = 0

    const overdueList = []

    tasks.forEach((t) => {
      if (t.status === 'completed') {
        completed++
        completedOnTime++
      } else if (t.status === 'in-progress') {
        inProgress++
      } else {
        pending++
      }

      if (t.dueDate && t.status !== 'completed') {
        const due = new Date(t.dueDate)
        due.setHours(0, 0, 0, 0)
        if (due < today) {
          overdue++
          const diffDays = Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24))
          overdueList.push({ ...t, daysOverdue: diffDays })
        }
      }
    })

    const total = tasks.length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
    const onTimeRate = (completed + inProgress + pending) > 0
      ? Math.round(((total - overdue) / (total || 1)) * 100)
      : 100

    return {
      total,
      completed,
      inProgress,
      pending,
      overdue,
      completionRate,
      onTimeRate,
      overdueList: overdueList.sort((a, b) => b.daysOverdue - a.daysOverdue)
    }
  }, [tasks, today])

  // Status Distribution Chart Data
  const statusData = useMemo(() => {
    return [
      { name: 'Completed', count: analytics.completed, color: '#10b981' },
      { name: 'In Progress', count: analytics.inProgress, color: '#f97316' },
      { name: 'Pending', count: analytics.pending, color: '#fbbf24' }
    ]
  }, [analytics])

  // Category Distribution Chart Data
  const categoryData = useMemo(() => {
    const counts = { personal: 0, college: 0, work: 0, other: 0 }
    tasks.forEach((t) => {
      const cat = (t.category || 'personal').toLowerCase()
      if (counts[cat] !== undefined) counts[cat]++
      else counts.other++
    })
    return [
      { name: 'Work', tasks: counts.work, fill: '#f97316' },
      { name: 'College', tasks: counts.college, fill: '#818cf8' },
      { name: 'Personal', tasks: counts.personal, fill: '#34d399' },
      { name: 'Other', tasks: counts.other, fill: '#38bdf8' }
    ]
  }, [tasks])

  // Priority Distribution
  const priorityData = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0 }
    tasks.forEach((t) => {
      const p = (t.priority || 'medium').toLowerCase()
      if (counts[p] !== undefined) counts[p]++
    })
    return [
      { name: 'High', count: counts.high, fill: '#ef4444' },
      { name: 'Medium', count: counts.medium, fill: '#f97316' },
      { name: 'Low', count: counts.low, fill: '#10b981' }
    ]
  }, [tasks])

  // 7-Day Velocity
  const velocityData = useMemo(() => {
    const days = []
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      d.setHours(0, 0, 0, 0)
      const next = new Date(d)
      next.setDate(next.getDate() + 1)

      const count = tasks.filter((t) => {
        const cDate = new Date(t.createdAt || Date.now())
        return cDate >= d && cDate < next
      }).length

      days.push({ day: dayNames[d.getDay()], count })
    }
    return days
  }, [tasks])

  return (
    <div className="analytics-page-layout">
      {/* Top Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Completion Ratio</span>
            <div className="metric-icon-wrap icon-success">
              <Award size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-success">{analytics.completionRate}%</span>
            <span className="metric-subtext">{analytics.completed} of {analytics.total} items</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">On-Time Health</span>
            <div className="metric-icon-wrap icon-info">
              <Target size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-info">{analytics.onTimeRate}%</span>
            <span className="metric-subtext">Schedule integrity</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Active Workload</span>
            <div className="metric-icon-wrap icon-warning">
              <Zap size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-warning">
              {analytics.inProgress + analytics.pending}
            </span>
            <span className="metric-subtext">Active tasks</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Overdue Tasks</span>
            <div className="metric-icon-wrap icon-danger">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-number text-danger">{analytics.overdue}</span>
            <span className="metric-subtext">Requires attention</span>
          </div>
        </div>
      </div>

      {/* Row 1 Charts: Status + Category */}
      <div className="dashboard-charts-grid">
        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Completed vs Active Workflow</h3>
              <p className="panel-subtitle">Proportion of finished versus open items</p>
            </div>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip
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
          </div>
        </div>

        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Category Distribution</h3>
              <p className="panel-subtitle">Task frequency across categories</p>
            </div>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={categoryData}
                margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222227" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121216',
                    borderColor: '#2e2e36',
                    borderRadius: '8px',
                    color: '#fafafa',
                    fontSize: '12px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
                  }}
                />
                <Bar dataKey="tasks" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Priority + 7-Day Velocity */}
      <div className="dashboard-charts-grid">
        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Priority Breakdown</h3>
              <p className="panel-subtitle">Distribution by urgency tier</p>
            </div>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={priorityData}
                margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222227" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121216',
                    borderColor: '#2e2e36',
                    borderRadius: '8px',
                    color: '#fafafa',
                    fontSize: '12px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel-card chart-panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Weekly Productivity Trend</h3>
              <p className="panel-subtitle">Task additions over the past 7 days</p>
            </div>
            <div className="trend-indicator-pill">
              <TrendingUp size={14} />
              <span>Velocity</span>
            </div>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart
                data={velocityData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="analyticsVelocity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222227" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                <Tooltip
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
                  dataKey="count"
                  name="Tasks Logged"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#analyticsVelocity)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Overdue Task In-Depth Analysis */}
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">Overdue Task Analysis</h3>
            <p className="panel-subtitle">
              {analytics.overdue === 0
                ? 'Zero overdue items. All deadlines are met!'
                : `${analytics.overdue} task(s) currently past due date`}
            </p>
          </div>
          {analytics.overdue > 0 && (
            <span className="overdue-total-badge">
              {analytics.overdue} action required
            </span>
          )}
        </div>

        <div className="overdue-analysis-container">
          {analytics.overdueList.length === 0 ? (
            <div className="empty-panel-box success-empty-box">
              <CheckCircle2 size={32} className="text-success" />
              <h4>Clean Sheet!</h4>
              <p>You have zero overdue tasks in your workspace. Keep up the great pace!</p>
            </div>
          ) : (
            <div className="overdue-list-grid">
              {analytics.overdueList.map((task) => (
                <div
                  key={task._id}
                  className="overdue-detail-card"
                  onClick={() => onViewTask(task)}
                >
                  <div className="overdue-card-header">
                    <CategoryPill category={task.category} />
                    <span className="overdue-days-pill">
                      {task.daysOverdue} day{task.daysOverdue > 1 ? 's' : ''} overdue
                    </span>
                  </div>
                  <h4 className="overdue-card-title">{task.title}</h4>
                  <div className="overdue-card-footer">
                    <PriorityBadge priority={task.priority} />
                    <span className="overdue-due-date">
                      Due: {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage
