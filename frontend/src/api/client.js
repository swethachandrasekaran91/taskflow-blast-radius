import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api'

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Attach JWT token to every request automatically
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('taskflow_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Intercept 401 Unauthorized responses to clear token if invalid
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-logout on failed login/register attempts
      const isAuthUrl = error.config.url.includes('/auth/login') || error.config.url.includes('/auth/register')
      if (!isAuthUrl) {
        localStorage.removeItem('taskflow_token')
        localStorage.removeItem('taskflow_user')
        window.dispatchEvent(new Event('taskflow_auth_expired'))
      }
    }
    return Promise.reject(error)
  }
)

export default client
