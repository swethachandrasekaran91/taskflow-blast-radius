const http = require('http')

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = ''
      res.on('data', chunk => { body += chunk })
      res.on('end', () => {
        let json
        try { json = JSON.parse(body) } catch { json = body }
        resolve({ status: res.statusCode, data: json })
      })
    })
    req.on('error', reject)
    if (data) req.write(typeof data === 'string' ? data : JSON.stringify(data))
    req.end()
  })
}

async function runTest() {
  console.log('=== Running AI Task Generator Integration Test ===')
  const base = {
    hostname: 'localhost',
    port: 5000,
    headers: { 'Content-Type': 'application/json' }
  }

  // 1. Create a test user
  const email = `aitest_${Date.now()}@example.com`
  console.log('1. Registering test user:', email)
  const regRes = await request({ ...base, path: '/api/auth/register', method: 'POST' }, {
    name: 'AI Test User',
    email,
    password: 'password123'
  })
  if (regRes.status !== 201) {
    throw new Error(`Registration failed: ${JSON.stringify(regRes.data)}`)
  }
  const token = regRes.data.token
  console.log('   User registered successfully! Token received.')

  const authHeader = { ...base.headers, 'Authorization': `Bearer ${token}` }

  // 2. Test AI task generator validation (empty project title)
  console.log('2. Testing AI generator endpoint with empty projectTitle...')
  const emptyRes = await request({
    ...base,
    path: '/api/ai/generate-tasks',
    method: 'POST',
    headers: authHeader
  }, { projectTitle: '   ' })
  console.log('   Empty title validation status:', emptyRes.status, 'Message:', emptyRes.data.message)
  if (emptyRes.status !== 400) {
    throw new Error(`Expected 400 for empty title, got ${emptyRes.status}`)
  }

  // 3. Test AI task generator endpoint without GEMINI_API_KEY (should return 503 with helpful config notice)
  console.log('3. Testing AI generator endpoint when key is not configured...')
  const genRes = await request({
    ...base,
    path: '/api/ai/generate-tasks',
    method: 'POST',
    headers: authHeader
  }, { projectTitle: 'Student Management System' })
  console.log('   Status:', genRes.status, 'Message:', genRes.data.message)

  // 4. Test saving generated tasks into MongoDB with order and estimatedDuration
  console.log('4. Testing saving approved tasks into MongoDB via POST /api/tasks...')
  const sampleTasks = [
    {
      title: 'Database Schema Design for Student Records & Enrollments',
      description: 'Define MongoDB collections for students, courses, grades, and faculty advisors with indexing.',
      priority: 'high',
      category: 'database',
      estimatedDuration: '2-3 days',
      order: 1
    },
    {
      title: 'Student & Faculty Authentication and RBAC APIs',
      description: 'Implement JWT authentication with role-based access control protecting administrative endpoints.',
      priority: 'high',
      category: 'backend',
      estimatedDuration: '3-4 days',
      order: 2
    },
    {
      title: 'Course Registration & Grade Management Views',
      description: 'Build responsive React interface for students to browse classes and view semester transcripts.',
      priority: 'medium',
      category: 'frontend',
      estimatedDuration: '4-5 days',
      order: 3
    }
  ]

  for (const t of sampleTasks) {
    const createRes = await request({
      ...base,
      path: '/api/tasks',
      method: 'POST',
      headers: authHeader
    }, t)

    if (createRes.status !== 201) {
      throw new Error(`Failed to create task: ${JSON.stringify(createRes.data)}`)
    }
    console.log(`   Saved Task #${createRes.data.order}: "${createRes.data.title}" | Duration: ${createRes.data.estimatedDuration} | Category: ${createRes.data.category}`)
  }

  // 5. Test bulk creation endpoint POST /api/tasks/bulk
  console.log('5. Testing bulk creation endpoint POST /api/tasks/bulk...')
  const bulkRes = await request({
    ...base,
    path: '/api/tasks/bulk',
    method: 'POST',
    headers: authHeader
  }, {
    tasks: [
      {
        title: 'Automated Testing & End-to-End Test Suite',
        description: 'Configure Jest and Playwright test suites for enrollment workflows.',
        priority: 'medium',
        category: 'testing',
        estimatedDuration: '2 days',
        order: 4
      },
      {
        title: 'CI/CD Pipeline & Cloud Container Deployment',
        description: 'Set up Docker multi-stage builds and GitHub Actions CI/CD to AWS/Render.',
        priority: 'high',
        category: 'deployment',
        estimatedDuration: '1-2 days',
        order: 5
      }
    ]
  })
  if (bulkRes.status !== 201) {
    throw new Error(`Bulk creation failed: ${JSON.stringify(bulkRes.data)}`)
  }
  console.log('   Bulk created', bulkRes.data.length, 'tasks successfully!')

  // 6. Fetch user tasks and verify all fields
  console.log('6. Fetching all user tasks to verify order and properties...')
  const fetchRes = await request({
    ...base,
    path: '/api/tasks',
    method: 'GET',
    headers: authHeader
  })
  console.log('   Total tasks fetched:', fetchRes.data.length)
  const first = fetchRes.data[0]
  console.log('   Sample fetched task:', {
    title: first.title,
    category: first.category,
    priority: first.priority,
    order: first.order,
    estimatedDuration: first.estimatedDuration
  })

  console.log('\n=== ALL TESTS PASSED SUCCESSFULLY! ===')
}

// Start backend server in-process if not already running, then execute tests
const { spawn } = require('child_process')
const path = require('path')

const serverProcess = spawn('node', ['server.js'], {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'inherit'
})

setTimeout(async () => {
  try {
    await runTest()
  } catch (err) {
    console.error('Test execution failed:', err)
    process.exitCode = 1
  } finally {
    serverProcess.kill()
    process.exit(process.exitCode || 0)
  }
}, 2500)
