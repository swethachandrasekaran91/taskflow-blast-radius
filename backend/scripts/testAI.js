require('dotenv').config()
const https = require('https')

const key = process.env.GEMINI_API_KEY
const prompt = 'Say hello in one word.'

const body = JSON.stringify({
  contents: [{ parts: [{ text: prompt }] }]
})

const req = https.request({
  hostname: 'generativelanguage.googleapis.com',
  path: '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + key,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  }
}, (res) => {
  let d = ''
  res.on('data', c => { d += c })
  res.on('end', () => {
    const j = JSON.parse(d)
    if (j.error) {
      console.error('ERR:', j.error.code, j.error.message.slice(0, 300))
    } else {
      console.log('SUCCESS:', j.candidates[0].content.parts[0].text)
    }
  })
})

req.write(body)
req.end()
