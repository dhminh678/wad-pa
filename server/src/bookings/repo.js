// bookings.repo (TN §5.2). Owner: Minh. Minimal scaffold versions with the fixed signatures.
export async function getById(db, id, { forUpdate = false } = {}) {
  const { rows } = await db.query(
    forUpdate ? 'SELECT * FROM bookings WHERE id = $1 FOR UPDATE' : 'SELECT * FROM bookings WHERE id = $1',
    [id],
  )
  return rows[0] || null
}

// The only writer of bookings.status / payment_status for other modules (Phúc does not UPDATE bookings).
export async function setState(db, id, { status, paymentStatus } = {}) {
  const { rows } = await db.query(
    `UPDATE bookings
        SET status = COALESCE($2, status),
            payment_status = COALESCE($3, payment_status)
      WHERE id = $1
      RETURNING *`,
    [id, status ?? null, paymentStatus ?? null],
  )
  return rows[0] || null
}
