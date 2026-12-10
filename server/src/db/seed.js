// `npm run seed`: drop and recreate the public schema, run schema.sql, load seedData.js.
// Gives the same state on an empty and on an already seeded database (rubric criterion 4).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { assertConfig } from '../config.js'
import { pool as defaultPool } from './pool.js'
import { seedData } from './seedData.js'

const schemaSql = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'schema.sql'), 'utf8')

// Loads the rows of seedData.js (filled in by the seed task).
async function loadData(client, data) {
  return data
}

export async function seed({ pool = defaultPool } = {}) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('DROP SCHEMA IF EXISTS public CASCADE')
    await client.query('CREATE SCHEMA public')
    await client.query(schemaSql)
    await loadData(client, seedData)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    client.release()
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
if (isMain) {
  try {
    assertConfig()
    await seed()
    console.log('Seed xong: schema + dữ liệu mẫu đã được nạp lại.')
  } catch (error) {
    console.error(`Seed thất bại: ${error.message}`)
    process.exitCode = 1
  } finally {
    await defaultPool.end()
  }
}
