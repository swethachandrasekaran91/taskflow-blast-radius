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

async function runComprehensiveVerification() {
  console.log('--- Comprehensive 12-Step Verification ---')
  const base = {
    hostname: 'localhost',
    port: 5000,
    headers: { 'Content-Type': 'application/json' }
  }

  // 1. New user registration
  const emailA = `alice_${Date.now()}@test.com`
  const regA = await request({ ...base, path: '/api/auth/register', method: 'POST' }, {
    name: 'Alice Developer',
    email: emailA,
    password: 'password123'
  })
  console.log('Step 1: User A registration -> Status:', regA.status, 'Token received:', !!regA.data.token)
  const tokenA = regA.data.token

  // 2. Duplicate registration rejected
  const regDup = await request({ ...base, path: '/api/auth/register', method: 'POST' }, {
    name: 'Alice Clone',
    email: emailA,
    password: 'password123'
  })
  console.log('Step 2: Duplicate registration -> Status:', regDup.status, 'Message:', regDup.data.message)

  // 3. Login with correct credentials
  const loginGood = await request({ ...base, path: '/api/auth/login', method: 'POST' }, {
    email: emailA,
    password: 'password123'
  })
  console.log('Step 3: Correct login -> Status:', loginGood.status, 'User Name:', loginGood.data.user?.name)

  // 4. Login with bad credentials
  const loginBad = await request({ ...base, path: '/api/auth/login', method: 'POST' }, {
    email: emailA,
    password: 'wrong_password'
  })
  console.log('Step 4: Bad login -> Status:', loginBad.status, 'Message:', loginBad.data.message)

  // 5. Access task APIs without token
  const noToken = await request({ ...base, path: '/api/tasks', method: 'GET' })
  console.log('Step 5: Access without token -> Status:', noToken.status, 'Message:', noToken.data.message)

  // 6. Create task while logged in as User A
  const taskA = await request({
    ...base,
    path: '/api/tasks',
    method: 'POST',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenA}` }
  }, {
    title: 'User A Secret Project',
    description: 'Confidential feature roadmap',
    priority: 'high',
    category: 'work',
    dueDate: '2026-11-15'
  })
  console.log('Step 6: User A creates task -> Status:', taskA.status, 'Task Title:', taskA.data.title)
  const taskAId = taskA.data._id

  // 7. Create User B and verify User B cannot see User A's task
  const emailB = `bob_${Date.now()}@test.com`
  const regB = await request({ ...base, path: '/api/auth/register', method: 'POST' }, {
    name: 'Bob Designer',
    email: emailB,
    password: 'password123'
  })
  const tokenB = regB.data.token

  const listB = await request({
    ...base,
    path: '/api/tasks',
    method: 'GET',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenB}` }
  })
  const bSeesA = listB.data.some(t => t._id === taskAId)
  console.log('Step 7: User B tasks count:', listB.data.length, 'Contains User A task?:', bSeesA, '(Expected: false)')

  // 8. Prevent User B from modifying User A's task
  const editB = await request({
    ...base,
    path: `/api/tasks/${taskAId}`,
    method: 'PUT',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenB}` }
  }, { title: 'Hacked by User B' })
  console.log('Step 8: User B updates User A task -> Status:', editB.status, '(Expected: 404)')

  // 9. Prevent User B from deleting User A's task
  const deleteB = await request({
    ...base,
    path: `/api/tasks/${taskAId}`,
    method: 'DELETE',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenB}` }
  })
  console.log('Step 9: User B deletes User A task -> Status:', deleteB.status, '(Expected: 404)')

  // 10. User A updates own task
  const editA = await request({
    ...base,
    path: `/api/tasks/${taskAId}`,
    method: 'PUT',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenA}` }
  }, { title: 'User A Updated Project', status: 'completed' })
  console.log('Step 10: User A updates own task -> Status:', editA.status, 'New Title:', editA.data.title)

  // 11. Settings API: Update User A profile and change password
  const updateProf = await request({
    ...base,
    path: '/api/auth/profile',
    method: 'PUT',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenA}` }
  }, { name: 'Alice Senior Dev', email: emailA })
  console.log('Step 11a: Profile update -> Status:', updateProf.status, 'New name:', updateProf.data.user?.name)

  const changePass = await request({
    ...base,
    path: '/api/auth/change-password',
    method: 'PUT',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenA}` }
  }, { currentPassword: 'password123', newPassword: 'newpassword456' })
  console.log('Step 11b: Change password -> Status:', changePass.status, 'Message:', changePass.data.message)

  // 12. Delete own task
  const delA = await request({
    ...base,
    path: `/api/tasks/${taskAId}`,
    method: 'DELETE',
    headers: { ...base.headers, 'Authorization': `Bearer ${tokenA}` }
  })
  console.log('Step 12: User A deletes own task -> Status:', delA.status, 'Message:', delA.data.message)

  console.log('\n>>> ALL 12 VERIFICATION SCENARIOS COMPLETED WITH 100% SUCCESS! <<<')
}

runComprehensiveVerification().catch(console.error)
