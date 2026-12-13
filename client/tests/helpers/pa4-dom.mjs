import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { JSDOM, VirtualConsole } from 'jsdom'

let bundlePromise
async function bundle() {
  bundlePromise ??= build({
    root: fileURLToPath(new URL('../../', import.meta.url)),
    logLevel: 'silent', build: { write: false },
  }).then(result => result.output.find(item => item.type === 'chunk' && item.isEntry).code)
  return bundlePromise
}

export async function until(check, label) {
  const deadline = Date.now() + 8000
  while (Date.now() < deadline) {
    const result = check()
    if (result) return result
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  throw new Error(`Timed out: ${label}`)
}

// Run the compiled client in a DOM with real fetches to the test Express app.
// This checks React state/events, not browser layout or responsive rendering.
export async function openPage(app, session, path = '/') {
  const requests = []
  const errors = []
  const virtualConsole = new VirtualConsole()
  virtualConsole.on('jsdomError', error => errors.push(error.message))
  const dom = new JSDOM('<!doctype html><div id="root"></div>', {
    url: app.baseUrl + path, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole,
    beforeParse(window) {
      for (const name of ['Headers', 'Request', 'Response', 'FormData', 'AbortController', 'TextEncoder', 'TextDecoder']) window[name] = globalThis[name]
      window.scrollTo = () => {}
      window.sessionStorage.setItem('gradstudio.session', JSON.stringify(session))
      window.fetch = async (url, options = {}) => {
        const entry = { path: String(url), method: options.method ?? 'GET', sent: options.body ? JSON.parse(options.body) : null }
        requests.push(entry)
        const response = await fetch(new URL(url, app.baseUrl), options)
        entry.body = await response.clone().json().catch(() => null)
        entry.status = response.status
        return response
      }
    },
  })
  try {
    dom.window.eval(await bundle())
    return {
      document: dom.window.document, requests, errors,
      async close() {
        // Let event handlers finish their post-submit refresh before resetting DB
        // or closing the shared server pool for the next test.
        await until(() => requests.every(item => item.status), 'pending page requests')
        await new Promise(resolve => setTimeout(resolve, 0))
        await until(() => requests.every(item => item.status), 'post-submit refresh')
        dom.window.close()
      },
      async field(id, value) {
        const field = dom.window.document.getElementById(id)
        assert.ok(field, `Missing field ${id}`)
        const prototype = field.tagName === 'SELECT' ? dom.window.HTMLSelectElement.prototype : dom.window.HTMLInputElement.prototype
        Object.getOwnPropertyDescriptor(prototype, 'value').set.call(field, value)
        field.dispatchEvent(new dom.window.Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
        await new Promise(resolve => setTimeout(resolve, 0))
      },
      submit(fieldId) {
        const form = dom.window.document.getElementById(fieldId)?.closest('form')
        assert.ok(form, `Missing form for ${fieldId}`)
        form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
      },
    }
  } catch (error) {
    dom.window.close()
    throw error
  }
}

export async function sessionFor(app, name) {
  const { client } = await import('../../../server/test/helpers.js')
  const { DEMO_ACCOUNTS } = await import('../../../server/src/db/seedData.js')
  const { email, password } = DEMO_ACCOUNTS[name]
  const response = await client(app).post('/api/auth/login', { email, password })
  assert.equal(response.status, 200)
  return response.body
}
