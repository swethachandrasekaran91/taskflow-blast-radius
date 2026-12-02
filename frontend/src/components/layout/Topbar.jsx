import React from 'react'
import { Menu, Plus, Sparkles, ChevronRight, Layers } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export const Topbar = ({ activePage, onOpenSidebar, onOpenAddTask, onOpenAiGenerator }) => {
  const { user } = useAuth()

  const pageTitles = {
    dashboard: 'Dashboard',
    'ai-generator': 'AI Task Generator',
    tasks: 'My Tasks',
    calendar: 'Calendar',
    analytics: 'Analytics',
    settings: 'Settings'
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  return (
    <header className="app-topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-trigger"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>

        {/* Clean, single-line breadcrumb without duplicate stacked headings */}
        <div className="topbar-breadcrumb">
          <div className="breadcrumb-pill">
            <Layers size={13} className="crumb-icon" />
            <span className="crumb-root">Workspace</span>
          </div>
          <ChevronRight size={13} className="crumb-arrow" />
          <span className="crumb-current">{pageTitles[activePage] || 'Dashboard'}</span>
        </div>
      </div>

      <div className="topbar-right">
        {onOpenAiGenerator && (
          <button
            className="btn btn-ai-topbar"
            onClick={onOpenAiGenerator}
            title="Generate Project Tasks with AI"
          >
            <Sparkles size={14} />
            <span className="btn-ai-text">AI Generator</span>
          </button>
        )}

        <button
          className="btn btn-primary btn-quick-add"
          onClick={onOpenAddTask}
          title="Create a new task (Shortcut: N)"
        >
          <Plus size={15} />
          <span>New Task</span>
        </button>

        <div className="topbar-user-badge" title={user?.email || user?.name}>
          <div className="topbar-avatar">{initials}</div>
          <span className="topbar-user-name">{user?.name?.split(' ')[0] || 'User'}</span>
        </div>
      </div>
    </header>
  )
}

export default Topbar
