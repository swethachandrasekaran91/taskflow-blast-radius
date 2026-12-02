const https = require('https')

/**
 * Makes a direct HTTPS REST call to Gemini v1beta API (compatible with AI Studio & AGY API keys)
 * @param {string} apiKey - Gemini API Key from .env
 * @param {string} model  - Model name e.g. 'gemini-3.5-flash-lite'
 * @param {string} prompt - Prompt text
 * @returns {Promise<string>} - Raw text response from model
 */
function callGeminiRest(apiKey, model, prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    })

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models/${model}:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    }

    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        try {
          const json = JSON.parse(data)
          if (json.error) {
            reject(new Error(json.error.message || `Gemini API error ${json.error.code}`))
          } else {
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || ''
            resolve(text)
          }
        } catch (e) {
          reject(new Error('Failed to parse Gemini API response: ' + e.message))
        }
      })
    })

    req.on('error', (e) => reject(new Error('Network error calling Gemini API: ' + e.message)))
    req.setTimeout(35000, () => {
      req.destroy()
      reject(new Error('Gemini API request timed out after 35 seconds'))
    })
    req.write(body)
    req.end()
  })
}

/**
 * Strips markdown code fences from Gemini response if present
 */
function cleanJsonOutput(raw) {
  if (!raw) return ''
  let cleaned = raw.trim()
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '')
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '')
  }
  return cleaned.trim()
}

/**
 * Calls Gemini across a resilient model fallback chain and parses JSON output
 * @param {string} prompt
 * @param {string} logPrefix
 * @returns {Promise<{ parsed: any, modelUsed: string, rawText: string }>}
 */
async function generateStructuredJson(prompt, logPrefix = '[Gemini AI]') {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_GEMINI_API_KEY') {
    const err = new Error('GEMINI_API_KEY is not configured in backend/.env. Please add your Gemini API key.')
    err.statusCode = 503
    throw err
  }

  const candidateModels = [
    process.env.GEMINI_MODEL,
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-flash-lite-latest'
  ].filter(Boolean)

  const uniqueModels = [...new Set(candidateModels)]

  let rawText = null
  let modelUsed = null
  let lastError = null

  for (const model of uniqueModels) {
    try {
      console.log(`${logPrefix} Trying model: ${model}`)
      const text = await callGeminiRest(apiKey.trim(), model, prompt)
      if (text) {
        rawText = text
        modelUsed = model
        console.log(`${logPrefix} Success with model: ${model}`)
        break
      }
    } catch (err) {
      lastError = err
      console.warn(`${logPrefix} Model ${model} failed:`, err.message)
    }
  }

  if (!rawText) {
    throw lastError || new Error('No response received from any available Gemini model')
  }

  const cleanedText = cleanJsonOutput(rawText)
  try {
    const parsed = JSON.parse(cleanedText)
    return { parsed, modelUsed, rawText: cleanedText }
  } catch (parseErr) {
    const err = new Error('AI returned an unexpected JSON format. Please try again.')
    err.statusCode = 502
    err.raw = cleanedText.slice(0, 500)
    throw err
  }
}

module.exports = {
  callGeminiRest,
  cleanJsonOutput,
  generateStructuredJson
}
