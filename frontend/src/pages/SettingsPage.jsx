import { useState } from 'react'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Shield,
  LogOut,
  Calendar
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth()

  // Profile update form state
  const [profileName, setProfileName] = useState(user?.name || '')
  const [profileEmail, setProfileEmail] = useState(user?.email || '')
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileError, setProfileError] = useState('')

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPass, setShowCurrentPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // Handle Profile Update
  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!profileName.trim() || !profileEmail.trim()) {
      setProfileError('Name and email cannot be empty.')
      return
    }

    setProfileLoading(true)
    setProfileError('')
    setProfileSuccess('')

    try {
      const response = await client.put('/auth/profile', {
        name: profileName.trim(),
        email: profileEmail.trim()
      })
      updateUser(response.data.user)
      setProfileSuccess('Profile updated successfully.')
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setProfileLoading(false)
    }
  }

  // Handle Password Change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!currentPassword || !newPassword) {
      setPasswordError('Please provide both current and new passwords.')
      return
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }

    setPasswordLoading(true)
    setPasswordError('')
    setPasswordSuccess('')

    try {
      const response = await client.put('/auth/change-password', {
        currentPassword,
        newPassword
      })
      setPasswordSuccess(response.data.message || 'Password changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const memberSinceFormatted = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recently'

  return (
    <div className="settings-page-layout">
      {/* Account Overview Header */}
      <div className="settings-user-card">
        <div className="settings-avatar-large">
          {user?.name
            ? user.name.slice(0, 2).toUpperCase()
            : 'U'}
        </div>
        <div className="settings-user-details">
          <h2 className="settings-user-name">{user?.name}</h2>
          <span className="settings-user-email">{user?.email}</span>
          <div className="settings-meta-row">
            <span className="meta-pill">
              <Calendar size={13} />
              Member since {memberSinceFormatted}
            </span>
            <span className="meta-pill role-pill">Workspace Owner</span>
          </div>
        </div>
      </div>

      <div className="settings-sections-grid">
        {/* Profile Information Panel */}
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Profile Information</h3>
              <p className="panel-subtitle">Update your personal account details</p>
            </div>
            <User size={18} className="text-muted" />
          </div>

          {profileSuccess && (
            <div className="form-alert form-alert-success">
              <CheckCircle2 size={16} />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="form-alert form-alert-error">
              <AlertCircle size={16} />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="settings-form">
            <div className="form-group">
              <label className="form-label" htmlFor="settings-name">
                Full Name
              </label>
              <div className="input-with-icon">
                <User size={16} className="input-icon-left" />
                <input
                  id="settings-name"
                  type="text"
                  className="form-input with-left-icon"
                  value={profileName}
                  onChange={(e) => {
                    setProfileName(e.target.value)
                    setProfileSuccess('')
                    setProfileError('')
                  }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-email">
                Email Address
              </label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon-left" />
                <input
                  id="settings-email"
                  type="email"
                  className="form-input with-left-icon"
                  value={profileEmail}
                  onChange={(e) => {
                    setProfileEmail(e.target.value)
                    setProfileSuccess('')
                    setProfileError('')
                  }}
                  required
                />
              </div>
            </div>

            <div className="settings-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={profileLoading}
              >
                {profileLoading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Security & Password Panel */}
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Security & Password</h3>
              <p className="panel-subtitle">Manage your account authentication password</p>
            </div>
            <Shield size={18} className="text-muted" />
          </div>

          {passwordSuccess && (
            <div className="form-alert form-alert-success">
              <CheckCircle2 size={16} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="form-alert form-alert-error">
              <AlertCircle size={16} />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="settings-form">
            <div className="form-group">
              <label className="form-label" htmlFor="settings-curr-pass">
                Current Password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-left" />
                <input
                  id="settings-curr-pass"
                  type={showCurrentPass ? 'text' : 'password'}
                  className="form-input with-left-icon with-right-btn"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value)
                    setPasswordSuccess('')
                    setPasswordError('')
                  }}
                  required
                />
                <button
                  type="button"
                  className="input-icon-right-btn"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                >
                  {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-new-pass">
                New Password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-left" />
                <input
                  id="settings-new-pass"
                  type={showNewPass ? 'text' : 'password'}
                  className="form-input with-left-icon with-right-btn"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    setPasswordSuccess('')
                    setPasswordError('')
                  }}
                  required
                />
                <button
                  type="button"
                  className="input-icon-right-btn"
                  onClick={() => setShowNewPass(!showNewPass)}
                >
                  {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-confirm-pass">
                Confirm New Password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-left" />
                <input
                  id="settings-confirm-pass"
                  type={showNewPass ? 'text' : 'password'}
                  className="form-input with-left-icon"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setPasswordSuccess('')
                    setPasswordError('')
                  }}
                  required
                />
              </div>
            </div>

            <div className="settings-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={passwordLoading}
              >
                {passwordLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="panel-card danger-zone-card">
        <div className="danger-zone-content">
          <div>
            <h4 className="danger-title">Sign Out of Session</h4>
            <p className="danger-subtext">
              Terminate your current active session on this device.
            </p>
          </div>
          <button className="btn btn-secondary-danger" onClick={logout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
