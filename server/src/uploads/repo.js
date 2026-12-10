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
