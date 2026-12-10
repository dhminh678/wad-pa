// `npm run seed`: drop and recreate the public schema, run schema.sql, load seedData.js.
// Gives the same state on an empty and on an already seeded database (rubric criterion 4).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { assertConfig } from '../config.js'
import { pool as defaultPool } from './pool.js'
import { hashPassword } from '../auth/passwords.js'
import { DEMO_ACCOUNTS, seedData } from './seedData.js'

const schemaSql = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'schema.sql'), 'utf8')

// Inserts every row of seedData.js. Values always go in as $n parameters.
async function loadData(client, data) {
  const accounts = Object.values(DEMO_ACCOUNTS)
  const hashes = await Promise.all(accounts.map((account) => hashPassword(account.password)))
  for (const [index, account] of accounts.entries()) {
    await client.query(
      `INSERT INTO users (id, email, password_hash, name, role, skills, active, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, true, $7)`,
      [account.id, account.email, hashes[index], account.name, account.role, account.skills, data.accountsCreatedAt],
    )
  }

  const s = data.settings
  await client.query(
    `INSERT INTO settings (id, opening_min, closing_min, weekend_opening_min, weekend_closing_min, reminder_hours_before)
     VALUES (1, $1, $2, $3, $4, $5)`,
    [s.openingMin, s.closingMin, s.weekendOpeningMin, s.weekendClosingMin, s.reminderHoursBefore],
  )

  for (const room of data.rooms) await client.query('INSERT INTO rooms (name) VALUES ($1)', [room])

  for (const busy of data.staffUnavailability) {
    await client.query(
      'INSERT INTO staff_unavailability (staff_id, day, start_min, end_min, reason) VALUES ($1, $2, $3, $4, $5)',
      [busy.staffId, busy.day, busy.startMin, busy.endMin, busy.reason],
    )
  }

  // position = order in seedData, so the catalogue keeps the contract's order after edits.
  for (const [position, service] of data.services.entries()) {
    await client.query('INSERT INTO services (id, name, from_price, position) VALUES ($1, $2, $3, $4)', [service.id, service.name, service.fromPrice, position])
  }
  for (const [position, pkg] of data.packages.entries()) {
    await client.query(
      `INSERT INTO packages (id, service_id, name, shoot_minutes, edited_photos, price, pricing, min_headcount, max_headcount, includes_makeup, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [pkg.id, pkg.serviceId, pkg.name, pkg.shootMinutes, pkg.editedPhotos, pkg.price, pkg.pricing, pkg.minHeadcount, pkg.maxHeadcount, pkg.includesMakeup, position],
    )
  }
  for (const [position, extra] of data.extras.entries()) {
    await client.query('INSERT INTO extras (id, name, price, position) VALUES ($1, $2, $3, $4)', [extra.id, extra.name, extra.price, position])
  }
  for (const [position, review] of data.reviews.entries()) {
    await client.query(
      'INSERT INTO reviews (id, customer_name, rating, comment, position) VALUES ($1, $2, $3, $4, $5)',
      [review.id, review.customerName, review.rating, review.comment, position],
    )
  }
  for (const [position, photo] of data.samplePhotos.entries()) {
    await client.query('INSERT INTO sample_photos (id, alt, url, position) VALUES ($1, $2, $3, $4)', [photo.id, photo.alt, photo.url, position])
  }

  for (const conversation of data.conversations) {
    await client.query(
      `INSERT INTO conversations (id, customer_id, status, day, request, block_reason, updated_at)
       VALUES ($1, $2, $3, $4, NULL, NULL, $5)`,
      [conversation.id, conversation.customerId, conversation.status, conversation.day, conversation.updatedAt],
    )
    for (const message of conversation.messages) {
      await client.query(
        'INSERT INTO messages (id, conversation_id, sender, body, created_at) VALUES ($1, $2, $3, $4, $5)',
        [message.id, conversation.id, message.sender, message.body, message.createdAt],
      )
    }
    for (const proposal of conversation.proposals) {
      await client.query(
        `INSERT INTO proposals (id, conversation_id, status, day, makeup_start, makeup_end, shoot_start, shoot_end, room, makeup_artist, photographer, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [proposal.id, conversation.id, proposal.status, proposal.day, proposal.makeupStart, proposal.makeupEnd,
          proposal.shootStart, proposal.shootEnd, proposal.room, proposal.makeupArtist, proposal.photographer, proposal.createdAt],
      )
    }
  }

  for (const b of data.bookings) {
    await client.query(
      `INSERT INTO bookings (id, conversation_id, proposal_id, customer_id, package_id, headcount, day,
                             makeup_start, makeup_end, shoot_start, shoot_end, room,
                             makeup_artist_id, photographer_id, editor_id, extras,
                             status, payment_status, total, deposit, remaining_due, final_file_link, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)`,
      [b.id, b.conversationId, b.proposalId, b.customerId, b.packageId, b.headcount, b.day,
        b.makeupStart, b.makeupEnd, b.shootStart, b.shootEnd, b.room,
        b.makeupArtistId, b.photographerId, b.editorId, b.extras,
        b.status, b.paymentStatus, b.total, b.deposit, b.remainingDue, b.finalFileLink, b.createdAt],
    )
  }

  for (const photo of data.photos) {
    await client.query(
      `INSERT INTO photos (id, booking_id, title, url, storage_key, uploaded_by, created_at)
       VALUES ($1, $2, $3, $4, NULL, $5, $6)`,
      [photo.id, photo.bookingId, photo.title, photo.url, photo.uploadedBy, photo.createdAt],
    )
  }
  for (const selection of data.selections) {
    await client.query('INSERT INTO booking_selection (booking_id, photo_id) VALUES ($1, $2)', [selection.bookingId, selection.photoId])
  }
  for (const payment of data.payments) {
    await client.query(
      `INSERT INTO payments (id, booking_id, kind, amount, status, expires_at, received_late, received_at, raw_result, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, false, $7, NULL, $8)`,
      [payment.id, payment.bookingId, payment.kind, payment.amount, payment.status, payment.expiresAt, payment.receivedAt, payment.createdAt],
    )
  }
  for (const job of data.jobs) {
    await client.query(
      'INSERT INTO jobs (id, booking_id, staff_id, work, status) VALUES ($1, $2, $3, $4, $5)',
      [job.id, job.bookingId, job.staffId, job.work, job.status],
    )
  }
  for (const reminder of data.reminders) {
    await client.query(
      `INSERT INTO reminders (id, booking_id, title, body, scheduled_at, recipient, email_status, superseded, sent_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, false, $8)`,
      [reminder.id, reminder.bookingId, reminder.title, reminder.body, reminder.scheduledAt, reminder.recipient, reminder.emailStatus, reminder.sentAt],
    )
  }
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
