// `npm run reminders`: one pass over due reminders, then exit. Owner: Phúc.
import { assertConfig } from '../config.js'

try {
  assertConfig()
} catch (error) {
  console.error(error.message)
  process.exit(1)
}

const { runDueReminders } = await import('./service.js')
const { pool } = await import('../db/pool.js')
try {
  const result = await runDueReminders()
  console.log(`Reminders: ${result.sent} sent, ${result.failed} failed.`)
} catch (error) {
  console.error('Reminders failed:', error.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
