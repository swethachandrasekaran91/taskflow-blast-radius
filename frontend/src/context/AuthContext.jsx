import { createContext, useContext, useState, useEffect } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('taskflow_user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('taskflow_token') || null)
  const [loading, setLoading] = useState(true)

  // Verify and refresh profile on app mount
  useEffect(() => {
    const verifyAuth = async () => {
      const savedToken = localStorage.getItem('taskflow_token')
      if (!savedToken) {
        setUser(null)
        setToken(null)
        setLoading(false)
        return
      }

      try {
        const response = await client.get('/auth/me')
        setUser(response.data.user)
        localStorage.setItem('taskflow_user', JSON.stringify(response.data.user))
      } catch (err) {
        console.warn('Session expired or invalid, logging out')
        setUser(null)
        setToken(null)
        localStorage.removeItem('taskflow_token')
        localStorage.removeItem('taskflow_user')
      } finally {
        setLoading(false)
      }
    }

    verifyAuth()

    const handleExpired = () => {
      setUser(null)
      setToken(null)
    }

    window.addEventListener('taskflow_auth_expired', handleExpired)
    return () => window.removeEventListener('taskflow_auth_expired', handleExpired)
  }, [])

  const login = async (email, password) => {
    const response = await client.post('/auth/login', { email, password })
    const { token: receivedToken, user: receivedUser } = response.data

    localStorage.setItem('taskflow_token', receivedToken)
    localStorage.setItem('taskflow_user', JSON.stringify(receivedUser))

    setToken(receivedToken)
    setUser(receivedUser)
    return response.data
  }

  const register = async (name, email, password) => {
    const response = await client.post('/auth/register', { name, email, password })
    const { token: receivedToken, user: receivedUser } = response.data

    localStorage.setItem('taskflow_token', receivedToken)
    localStorage.setItem('taskflow_user', JSON.stringify(receivedUser))

    setToken(receivedToken)
    setUser(receivedUser)
    return response.data
  }

  const logout = () => {
    localStorage.removeItem('taskflow_token')
    localStorage.removeItem('taskflow_user')
    setToken(null)
    setUser(null)
  }

  const updateUser = (updatedUser) => {
    setUser(updatedUser)
    localStorage.setItem('taskflow_user', JSON.stringify(updatedUser))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
