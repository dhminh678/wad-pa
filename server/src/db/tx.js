// Transactions. Every function that writes and takes a `db` argument expects to run
// inside the transaction its caller opened with withTx (TN §5.2).
import { pool } from './pool.js'

export async function withTx(fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    client.release()
  }
}

// Serialises every change that holds or moves a slot (successful deposit, reschedule).
// Must be called first inside withTx; released automatically at COMMIT/ROLLBACK.
export const SCHEDULE_LOCK_KEY = 42

export async function lockSchedule(client) {
  await client.query('SELECT pg_advisory_xact_lock($1)', [SCHEDULE_LOCK_KEY])
}
