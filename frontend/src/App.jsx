import { useState, useEffect, useCallback } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import client from './api/client'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import TaskModal from './components/modals/TaskModal'
import TaskDetailModal from './components/modals/TaskDetailModal'
import ConfirmModal from './components/common/ConfirmModal'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TasksPage from './pages/TasksPage'
import CalendarPage from './pages/CalendarPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SettingsPage from './pages/SettingsPage'
import AiProjectTaskGenerator from './components/ai/AiProjectTaskGenerator'
import BrandLogo from './components/common/BrandLogo'
import './App.css'

function AppContent() {
  const { isAuthenticated, loading: authLoading } = useAuth()

  // Auth screen toggle: 'login' | 'register'
  const [authView, setAuthView] = useState('login')

  // Main active navigation page: 'dashboard' | 'ai-generator' | 'tasks' | 'calendar' | 'analytics' | 'settings'
  const [activePage, setActivePage] = useState('dashboard')

  // Workspace tasks state
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)

  // Mobile sidebar drawer
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Task creation/editing modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [initialDueDate, setInitialDueDate] = useState('')

  // Task detail viewer modal state
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [viewingTask, setViewingTask] = useState(null)

  // Confirm delete modal state
  const [confirmModalOpen, setConfirmModalOpen] = useState(false)
  const [taskToDeleteId, setTaskToDeleteId] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Fetch tasks for authenticated user
  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) return
    setTasksLoading(true)
    try {
      const response = await client.get('/tasks')
      setTasks(response.data || [])
    } catch (err) {
      console.error('Failed to load tasks:', err)
    } finally {
      setTasksLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks()
    } else {
      setTasks([])
    }
  }, [isAuthenticated, fetchTasks])

  // Save (Create or Update) task
  const handleSaveTask = async (taskData) => {
    if (editingTask) {
      const response = await client.put(`/tasks/${editingTask._id}`, taskData)
      setTasks((prev) =>
        prev.map((t) => (t._id === editingTask._id ? response.data : t))
      )
      if (viewingTask && viewingTask._id === editingTask._id) {
        setViewingTask(response.data)
      }
    } else {
      const response = await client.post('/tasks', taskData)
      setTasks((prev) => [response.data, ...prev])
    }
    setTaskModalOpen(false)
    setEditingTask(null)
    setInitialDueDate('')
  }

  // Initiate Task Delete
  const handleOpenDelete = (taskId) => {
    setTaskToDeleteId(taskId)
    setConfirmModalOpen(true)
  }

  // Confirm Task Delete
  const handleConfirmDelete = async () => {
    if (!taskToDeleteId) return
    setDeleteLoading(true)
    try {
      await client.delete(`/tasks/${taskToDeleteId}`)
      setTasks((prev) => prev.filter((t) => t._id !== taskToDeleteId))
      setConfirmModalOpen(false)
      setTaskToDeleteId(null)
      if (detailModalOpen && viewingTask?._id === taskToDeleteId) {
        setDetailModalOpen(false)
        setViewingTask(null)
      }
    } catch (err) {
      console.error('Failed to delete task:', err)
      alert('Failed to delete task. Please try again.')
    } finally {
      setDeleteLoading(false)
    }
  }

  // Quick Status Change
  const handleStatusChange = async (task, newStatus) => {
    try {
      const response = await client.patch(`/tasks/${task._id}/status`, {
        status: newStatus
      })
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? response.data : t))
      )
      if (viewingTask && viewingTask._id === task._id) {
        setViewingTask(response.data)
      }
    } catch (err) {
      console.error('Failed to update status:', err)
      // Fallback to full PUT if patch fails
      try {
        const response = await client.put(`/tasks/${task._id}`, {
          ...task,
          status: newStatus
        })
        setTasks((prev) =>
          prev.map((t) => (t._id === task._id ? response.data : t))
        )
      } catch (putErr) {
        console.error('Status fallback update failed:', putErr)
      }
    }
  }

  // Open Task Modal for Edit
  const handleOpenEdit = (task) => {
    setEditingTask(task)
    setInitialDueDate('')
    setTaskModalOpen(true)
  }

  // Open Task Modal for Create
  const handleOpenCreate = (dueDate = '') => {
    setEditingTask(null)
    setInitialDueDate(dueDate)
    setTaskModalOpen(true)
  }

  // Open Task Details View
  const handleViewTask = (task) => {
    setViewingTask(task)
    setDetailModalOpen(true)
  }

  // Fullscreen loading spinner while checking JWT session
  if (authLoading) {
    return (
      <div className="fullscreen-loading">
        <BrandLogo size={52} subtitle="LOADING WORKSPACE..." />
        <div className="loading-spinner-ring" />
      </div>
    )
  }

  // Render Authentication pages if unauthenticated
  if (!isAuthenticated) {
    return authView === 'login' ? (
      <LoginPage onSwitchToRegister={() => setAuthView('register')} />
    ) : (
      <RegisterPage onSwitchToLogin={() => setAuthView('login')} />
    )
  }

  // Render Authenticated SaaS Dashboard Application
  return (
    <div className="saas-app-layout">
      {/* Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        taskCount={tasks.length}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="saas-main-viewport">
        <Topbar
          activePage={activePage}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddTask={() => handleOpenCreate('')}
          onOpenAiGenerator={() => setActivePage('ai-generator')}
        />

        <main className="saas-page-content">
          {activePage === 'dashboard' && (
            <DashboardPage
              tasks={tasks}
              onOpenAddTask={() => handleOpenCreate('')}
              onEditTask={handleOpenEdit}
              onDeleteTask={handleOpenDelete}
              onStatusChange={handleStatusChange}
              onViewTask={handleViewTask}
              onNavigateToTasks={() => setActivePage('tasks')}
              onTasksAdded={fetchTasks}
            />
          )}

          {activePage === 'ai-generator' && (
            <div className="standalone-ai-page">
              <AiProjectTaskGenerator onTasksAdded={fetchTasks} isEmbedded={false} />
            </div>
          )}

          {activePage === 'tasks' && (
            <TasksPage
              tasks={tasks}
              loading={tasksLoading}
              onOpenAddTask={() => handleOpenCreate('')}
              onEditTask={handleOpenEdit}
              onDeleteTask={handleOpenDelete}
              onStatusChange={handleStatusChange}
              onViewTask={handleViewTask}
              onRoadmapMerged={setTasks}
            />
          )}

          {activePage === 'calendar' && (
            <CalendarPage
              tasks={tasks}
              onOpenAddTaskWithDate={(dateStr) => handleOpenCreate(dateStr)}
              onViewTask={handleViewTask}
            />
          )}

          {activePage === 'analytics' && (
            <AnalyticsPage
              tasks={tasks}
              onViewTask={handleViewTask}
            />
          )}

          {activePage === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false)
          setEditingTask(null)
          setInitialDueDate('')
        }}
        onSave={handleSaveTask}
        task={editingTask}
        initialDueDate={initialDueDate}
      />

      <TaskDetailModal
        isOpen={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false)
          setViewingTask(null)
        }}
        task={viewingTask}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
        onStatusChange={handleStatusChange}
      />

      <ConfirmModal
        isOpen={confirmModalOpen}
        title="Delete Task"
        message="Are you sure you want to permanently delete this task? This action cannot be undone."
        confirmText="Delete Task"
        confirmVariant="danger"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmModalOpen(false)
          setTaskToDeleteId(null)
        }}
      />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
