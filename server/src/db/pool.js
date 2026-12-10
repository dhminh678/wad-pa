// One pg.Pool for the whole process. DATABASE_URL is the only way to find the database.
import pg from 'pg'
import { config } from '../config.js'

// Return DATE columns as 'YYYY-MM-DD' strings instead of JS Dates (no time-zone shift).
pg.types.setTypeParser(1082, (value) => value)

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 10_000,
})

pool.on('error', (error) => {
  // An idle client lost its connection; the next query gets a new one.
  console.error('PostgreSQL pool error:', error.message)
})

export function query(text, params = []) {
  return pool.query(text, params)
}
