// S2 — no secret in the code: without JWT_SECRET the server stops with a message,
// only src/config.js reads the environment, and .env.example lists every variable.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(serverDir, 'src')
const entry = path.join(srcDir, 'server.js')

function runServer(env, timeoutMs = 20_000) {
  return new Promise((resolve) => {
    let settled = false
    let stdout = ''
    let stderr = ''
    const child = spawn(process.execPath, [entry], { cwd: serverDir, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ ...result, child, output: () => ({ stdout, stderr }) })
    }
    const timer = setTimeout(() => finish({ started: false, timedOut: true }), timeoutMs)
    child.stdout.on('data', (chunk) => {
      stdout += chunk
      const match = /listening on port (\d+)/i.exec(stdout)
      if (match) finish({ started: true, port: Number(match[1]) })
    })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('exit', (code) => finish({ started: false, code }))
    child.on('error', (error) => finish({ started: false, error }))
  })
}

function childEnv(overrides) {
  const env = { ...process.env, PORT: '0', REMINDER_INTERVAL_SECONDS: '0', ...overrides }
  for (const [key, value] of Object.entries(env)) if (value === undefined) delete env[key]
  return env
}

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entryItem) => {
    const full = path.join(dir, entryItem.name)
    if (entryItem.isDirectory()) return sourceFiles(full)
    return /\.(m?js|sql)$/.test(entryItem.name) ? [full] : []
  })
}

test('S2 the server starts with JWT_SECRET and stops with a message without it', async () => {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL must be set for npm test')

  // The request that must succeed: with a secret the server starts and answers in the error shape.
  const running = await runServer(childEnv({ JWT_SECRET: randomBytes(32).toString('hex') }))
  try {
    assert.equal(running.started, true, `server did not start: ${JSON.stringify(running.output())}`)
    const response = await fetch(`http://127.0.0.1:${running.port}/api/no-such-endpoint`)
    assert.equal(response.status, 404)
    const body = await response.json()
    assert.equal(body.error.code, 'NOT_FOUND')
  } finally {
    running.child.kill()
  }

  for (const secret of [undefined, '']) {
    const refused = await runServer(childEnv({ JWT_SECRET: secret }))
    if (refused.started) refused.child.kill()
    assert.equal(refused.started, false, `server started without JWT_SECRET (${JSON.stringify(secret)})`)
    assert.notEqual(refused.code, 0, 'server must exit with a non-zero code')
    assert.match(refused.output().stderr, /JWT_SECRET/, 'the message must name JWT_SECRET')
  }
})

test('S2 only src/config.js reads process.env and no secret has a fallback in code', () => {
  const files = sourceFiles(srcDir)
  assert.ok(files.some((file) => file.endsWith(`${path.sep}config.js`)), 'src/config.js must exist')
  for (const file of files) {
    const code = fs.readFileSync(file, 'utf8')
    const name = path.relative(serverDir, file)
    if (!file.endsWith(`src${path.sep}config.js`)) {
      assert.doesNotMatch(code, /process\.env/, `${name} reads process.env (only src/config.js may)`)
    }
    assert.doesNotMatch(code, /process\.env\.\w+\s*(\|\||\?\?)\s*['"`]/, `${name} has an env fallback literal`)
    assert.doesNotMatch(code, /postgres(?:ql)?:\/\/[^\s'"`/:@]+:[^\s'"`@]+@/i, `${name} contains a connection string with a password`)
    assert.doesNotMatch(code, /jwt\.sign\([^)]*['"`][^'"`]{4,}['"`]\s*[,)]/, `${name} signs a JWT with a literal key`)
  }
})

test('S2 .env.example lists every variable the server reads, secrets left empty', () => {
  const configCode = fs.readFileSync(path.join(srcDir, 'config.js'), 'utf8')
  const read = new Set([...configCode.matchAll(/\b(?:text|required|integer|durationSeconds)\('([A-Z][A-Z0-9_]*)'/g)].map((m) => m[1]))
  assert.ok(read.has('JWT_SECRET') && read.has('DATABASE_URL'), 'config.js must read JWT_SECRET and DATABASE_URL')

  const example = fs.readFileSync(path.join(serverDir, '.env.example'), 'utf8')
  const listed = new Map(example.split(/\r?\n/)
    .filter((line) => /^[A-Z][A-Z0-9_]*=/.test(line))
    .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()]))

  for (const name of read) assert.ok(listed.has(name), `.env.example is missing ${name}`)
  for (const secret of ['JWT_SECRET', 'VNP_HASH_SECRET', 'VNP_TMN_CODE', 'SMTP_PASS']) {
    assert.equal(listed.get(secret), '', `${secret} must stay empty in .env.example`)
  }
  assert.equal(listed.get('APP_NOW'), '2026-10-23T14:00:00+07:00')
  assert.equal(listed.get('VNP_RETURN_URL'), 'http://localhost:4173/thanh-toan/ket-qua')
})
