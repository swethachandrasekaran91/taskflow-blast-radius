import { useState } from 'react'
import { Eye, EyeOff, ArrowRight, AlertCircle, Lock, Mail, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import BrandLogo from '../components/common/BrandLogo'

export const RegisterPage = ({ onSwitchToLogin }) => {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await register(name.trim(), email.trim(), password)
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-viewport">
      <div className="auth-card">
        <div className="auth-card-header">
          <div className="auth-logo-center-wrap" style={{ marginBottom: '16px' }}>
            <BrandLogo size={46} showText={false} />
          </div>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Join TaskFlow AI — The Developer Task Platform</p>
        </div>

        {error && (
          <div className="form-alert form-alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              Full Name
            </label>
            <div className="input-with-icon">
              <User size={17} className="input-icon-left" />
              <input
                id="register-name"
                type="text"
                className="form-input with-left-icon"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email Address
            </label>
            <div className="input-with-icon">
              <Mail size={17} className="input-icon-left" />
              <input
                id="register-email"
                type="email"
                className="form-input with-left-icon"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div className="input-with-icon">
              <Lock size={17} className="input-icon-left" />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input with-left-icon with-right-btn"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="input-icon-right-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-confirm-password">
              Confirm Password
            </label>
            <div className="input-with-icon">
              <Lock size={17} className="input-icon-left" />
              <input
                id="register-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input with-left-icon"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-auth-submit"
            disabled={loading}
          >
            {loading ? (
              <span className="auth-loading-spinner">Creating account...</span>
            ) : (
              <>
                <span>Create Workspace Account</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer-link">
          <span>Already have an account?</span>
          <button
            type="button"
            className="btn-link"
            onClick={onSwitchToLogin}
          >
            Sign in instead
          </button>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
