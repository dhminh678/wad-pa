// bookings.repo (TN §5.2). Owner: Minh. Fixed signatures shared with payments/fulfilment.
export async function getById(db, id, { forUpdate = false } = {}) {
  const { rows } = await db.query(
    forUpdate ? 'SELECT * FROM bookings WHERE id = $1 FOR UPDATE' : 'SELECT * FROM bookings WHERE id = $1',
    [id],
  )
  return rows[0] || null
}

// The only writer of bookings.status / payment_status for other modules (Phúc does not UPDATE bookings).
// Call inside withTx after ownership/transition checks and locking the booking.
// Booking completion and its linked conversation commit or roll back together.
export async function setState(db, id, { status, paymentStatus } = {}) {
  const { rows } = await db.query(
    `UPDATE bookings
        SET status = COALESCE($2, status),
            payment_status = COALESCE($3, payment_status),
            remaining_due = CASE WHEN $3 = 'Đã thanh toán đủ' THEN 0 ELSE remaining_due END
      WHERE id = $1
      RETURNING *`,
    [id, status ?? null, paymentStatus ?? null],
  )
  const booking = rows[0] || null
  if (booking && status === 'Hoàn thành') {
    await db.query(
      "UPDATE conversations SET status = 'Hoàn thành' WHERE id = $1",
      [booking.conversation_id],
    )
  }
  return booking
}
