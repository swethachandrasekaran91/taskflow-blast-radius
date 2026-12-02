import React from 'react'
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BarChart3,
  Settings,
  LogOut,
  X,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import BrandLogo from '../common/BrandLogo'

export const Sidebar = ({ activePage, setActivePage, taskCount = 0, isOpen, onClose }) => {
  const { user, logout } = useAuth()

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'ai-generator', label: 'AI Task Generator', icon: Sparkles, badge: 'AI' },
    { id: 'tasks', label: 'My Tasks', icon: CheckSquare, badge: taskCount },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  const handleNavClick = (pageId) => {
    setActivePage(pageId)
    if (onClose) onClose()
  }

  // Get user initials
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && <div className="sidebar-mobile-backdrop" onClick={onClose} />}

      <aside className={`app-sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <BrandLogo size={36} subtitle="TASK GENERATOR" />

          <button
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-group-title">MAIN NAVIGATION</div>
          <ul className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id
              return (
                <li key={item.id} className="nav-list-item">
                  <button
                    className={`nav-button ${isActive ? 'nav-active' : ''} ${item.id === 'ai-generator' ? 'nav-ai-button' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <Icon size={18} className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className={`nav-badge ${item.id === 'ai-generator' ? 'nav-badge-ai' : ''}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="sidebar-bottom-section">
          <div className="user-profile-widget" onClick={() => handleNavClick('settings')}>
            <div className="user-avatar-circle">{initials}</div>
            <div className="user-info-text">
              <span className="user-name-display">{user?.name || 'User'}</span>
              <span className="user-email-display">{user?.email || 'user@taskflow.io'}</span>
            </div>
          </div>

          <button
            className="btn-logout"
            onClick={logout}
            title="Sign out of your account"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
