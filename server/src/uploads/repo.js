// photos.repo (TN §5.2). Owner: Tuấn. Used by bookings/view.js and fulfilment.
export async function listForBooking(db, bookingId) {
  const { rows } = await db.query(
    `SELECT id, booking_id, title, url
       FROM photos
      WHERE booking_id = $1
      ORDER BY created_at, id`,
    [bookingId],
  )
  return rows.map((row) => ({ id: row.id, bookingId: row.booking_id, title: row.title, url: row.url }))
}

// Staff "assigned" to a booking = has any job on it (TN §2.9). Read-only on Phúc's jobs
// table, agreed with Phúc (CHANGELOG-NOI-BO 11/12); uploads never write to jobs.
export async function isAssignedStaff(db, bookingId, staffId) {
  const { rows } = await db.query('SELECT 1 FROM jobs WHERE booking_id = $1 AND staff_id = $2 LIMIT 1', [bookingId, staffId])
  return rows.length > 0
}

// New uploaded preview: id photo-<n> (photo_seq starts at 2), url = the protected file endpoint.
export async function insertUploadedPhoto(db, { bookingId, title, storageKey, uploadedBy }) {
  const { rows: [{ id }] } = await db.query("SELECT 'photo-' || nextval('photo_seq') AS id")
  const url = `/api/bookings/${bookingId}/photos/${id}/file`
  await db.query(
    `INSERT INTO photos (id, booking_id, title, url, storage_key, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, bookingId, title, url, storageKey, uploadedBy],
  )
  return { id, bookingId, title, url }
}

// An uploaded (stored) photo of this booking; seed samples have no storage_key.
export async function getUploadedPhoto(db, bookingId, photoId) {
  const { rows } = await db.query(
    'SELECT id, booking_id, storage_key FROM photos WHERE id = $1 AND booking_id = $2 AND storage_key IS NOT NULL',
    [photoId, bookingId],
  )
  return rows[0] || null
}
