// Entry point: check the configuration, check the database, then listen on PORT
// (every interface). Without JWT_SECRET the server stops with a message (S2).
import { config, configErrors } from './config.js'

if (configErrors.length) {
  console.error(`GradStudio server không khởi động được:\n- ${configErrors.join('\n- ')}`)
  process.exit(1)
}

const { pool } = await import('./db/pool.js')
try {
  await pool.query('SELECT 1')
} catch (error) {
  console.error(`Không kết nối được PostgreSQL qua DATABASE_URL: ${error.message}`)
  process.exit(1)
}

const { createApp } = await import('./app.js')
const server = createApp().listen(config.port, (error) => {
  if (error) {
    console.error(`Không mở được cổng ${config.port}: ${error.message}`)
    process.exit(1)
  }
  console.log(`GradStudio API listening on port ${server.address().port}`)
})

let reminderTimer = null
if (config.reminderIntervalSeconds > 0) {
  const { runDueReminders } = await import('./reminders/service.js')
  reminderTimer = setInterval(() => {
    runDueReminders().catch((error) => console.error('Reminder run failed:', error.message))
  }, config.reminderIntervalSeconds * 1000)
}

function shutdown() {
  if (reminderTimer) clearInterval(reminderTimer)
  server.close(() => pool.end().finally(() => process.exit(0)))
  server.closeAllConnections()
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
