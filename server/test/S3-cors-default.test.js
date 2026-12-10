// S3 — CORS with CORS_ORIGIN empty (the default in .env.example): the server sends no CORS
// header to any origin; the built front end reaches the API through the same origin (proxy).
// CORS_ORIGIN="*" is refused at start-up.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { client, startApp } from './helpers.js'

let app
before(async () => { app = await startApp() })
after(async () => { await app?.close() })

test('S3 with CORS_ORIGIN empty no origin ever gets a CORS header', async () => {
  for (const origin of ['http://attacker.example', 'http://localhost:4173', 'null']) {
    const response = await client(app).get('/api/catalogue', { headers: { Origin: origin } })
    assert.equal(response.status, 200)
    assert.deepEqual(Object.keys(response.headers).filter((name) => name.startsWith('access-control-')), [], origin)
  }
  const preflight = await client(app).send('OPTIONS', '/api/auth/login', {
    headers: { Origin: 'http://attacker.example', 'Access-Control-Request-Method': 'POST' },
  })
  assert.equal(preflight.headers['access-control-allow-origin'], undefined)
})

test('S3 the server refuses to start with CORS_ORIGIN="*"', async () => {
  const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const env = { ...process.env, CORS_ORIGIN: '*', PORT: '0', REMINDER_INTERVAL_SECONDS: '0' }
  const result = await new Promise((resolve) => {
    let output = ''
    const child = spawn(process.execPath, ['src/server.js'], { cwd: serverDir, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const timer = setTimeout(() => { child.kill(); resolve({ code: 'timeout', output }) }, 20_000)
    child.stdout.on('data', (chunk) => {
      output += chunk
      if (/listening on port/i.test(output)) { clearTimeout(timer); child.kill(); resolve({ code: 'started', output }) }
    })
    child.stderr.on('data', (chunk) => { output += chunk })
    child.on('exit', (code) => { clearTimeout(timer); resolve({ code, output }) })
  })
  assert.notEqual(result.code, 'started', 'the server must not listen with CORS_ORIGIN="*"')
  assert.notEqual(result.code, 0)
  assert.match(result.output, /CORS_ORIGIN/)

  const stillFine = await client(app).get('/api/catalogue')
  assert.equal(stillFine.status, 200)
})
