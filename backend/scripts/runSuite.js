const http = require('http')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config({ path: path.join(__dirname, '../.env') })

// Helper to make HTTP requests
function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = ''
      res.on('data', chunk => { body += chunk })
      res.on('end', () => {
        let json
        try {
          json = JSON.parse(body)
        } catch {
          json = body
        }
        resolve({ status: res.statusCode, data: json, headers: res.headers })
      })
    })
    req.on('error', reject)
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data))
    }
    req.end()
  })
}

async function runTests() {
  console.log('--- Starting Backend API Test Suite ---')
  const base = {
    hostname: 'localhost',
    port: process.env.PORT || 5000,
    headers: { 'Content-Type': 'application/json' }
  }

  // 1. Test unauthenticated request to /api/tasks
  const unauthRes = await request({
    ...base,
    path: '/api/tasks',
    method: 'GET'
  })
  console.log('1. Unauthenticated /api/tasks status:', unauthRes.status, '(expected 401)')
  if (unauthRes.status !== 401) throw new Error('Unauthenticated test failed')

  // 2. Test registration duplicate
  const dupRes = await request({
    ...base,
    path: '/api/auth/register',
    method: 'POST'
  }, { name: 'Duplicate User', email: 'swetha.test@gmail.com', password: 'password123' })
  console.log('2. Duplicate registration status:', dupRes.status, '(expected 409)')
  if (dupRes.status !== 409) throw new Error('Duplicate test failed')

  // 3. Test wrong password
  const wrongPassRes = await request({
    ...base,
    path: '/api/auth/login',
    method: 'POST'
  }, { email: 'swetha.test@gmail.com', password: 'wrongpassword' })
  console.log('3. Wrong password status:', wrongPassRes.status, '(expected 401)')
  if (wrongPassRes.status !== 401) throw new Error('Wrong password test failed')

  // 4. Test login with correct password or register a new test user
  const testEmail = `testuser_${Date.now()}@example.com`
  const regRes = await request({
    ...base,
    path: '/api/auth/register',
    method: 'POST'
  }, { name: 'Test User', email: testEmail, password: 'password123' })
  console.log('4. New user registration status:', regRes.status, '(expected 201)')
  const token = regRes.data.token
  if (!token) throw new Error('Failed to obtain token from registration')

  // 5. Test GET /api/auth/me
  const meRes = await request({
    ...base,
    path: '/api/auth/me',
    method: 'GET',
    headers: { ...base.headers, 'Authorization': `Bearer ${token}` }
  })
  console.log('5. GET /api/auth/me status:', meRes.status, 'User:', meRes.data.user?.email)
  if (meRes.status !== 200) throw new Error('/api/auth/me failed')

  // 6. Test POST /api/tasks
  const createRes = await request({
    ...base,
    path: '/api/tasks',
    method: 'POST',
    headers: { ...base.headers, 'Authorization': `Bearer ${token}` }
  }, {
    title: 'Automated Test Task',
    description: 'Testing task creation',
    priority: 'high',
    category: 'work',
    status: 'in-progress'
  })
  console.log('6. Create task status:', createRes.status, 'Task ID:', createRes.data._id)
  if (createRes.status !== 201) throw new Error('Task creation failed')
  const taskId = createRes.data._id

  // 7. Test PUT /api/tasks/:id
  const updateRes = await request({
    ...base,
    path: `/api/tasks/${taskId}`,
    method: 'PUT',
    headers: { ...base.headers, 'Authorization': `Bearer ${token}` }
  }, {
    title: 'Automated Test Task (Updated)',
    status: 'completed'
  })
  console.log('7. Update task status:', updateRes.status, 'New status:', updateRes.data.status)
  if (updateRes.status !== 200) throw new Error('Task update failed')

  // 8. Test DELETE /api/tasks/:id
  const delRes = await request({
    ...base,
    path: `/api/tasks/${taskId}`,
    method: 'DELETE',
    headers: { ...base.headers, 'Authorization': `Bearer ${token}` }
  })
  console.log('8. Delete task status:', delRes.status, 'Message:', delRes.data.message)
  if (delRes.status !== 200) throw new Error('Task deletion failed')

  console.log('--- ALL BACKEND ENDPOINT TESTS PASSED! ---')
}

// Check if server is already running, if not start it temporarily
const req = http.get('http://localhost:5000/api/tasks', (res) => {
  runTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); })
})
req.on('error', () => {
  console.log('Starting local server for testing...')
  const app = require('../server.js')
  setTimeout(() => {
    runTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); })
  }, 1000)
})
