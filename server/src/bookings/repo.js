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

export async function insert(db, { conversation, proposal, pkg, headcount, makeupArtist, photographer, editor, totals, extras }) {
  const { rows: [{ n }] } = await db.query("SELECT nextval('booking_seq') AS n")
  const { rows } = await db.query(
    `INSERT INTO bookings (id,conversation_id,proposal_id,customer_id,package_id,headcount,day,
      makeup_start,makeup_end,shoot_start,shoot_end,room,makeup_artist_id,photographer_id,editor_id,extras,
      status,payment_status,total,deposit,remaining_due)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'Chờ cọc 30%','Chờ cọc',$17,$18,$19) RETURNING *`,
    [`GS-${n}`, conversation.id, proposal.id, conversation.customer_id, pkg.id, headcount, proposal.day,
      proposal.makeup_start, proposal.makeup_end, proposal.shoot_start, proposal.shoot_end, proposal.room,
      makeupArtist?.id ?? null, photographer.id, editor.id, extras, totals.total, totals.deposit, totals.remaining])
  return rows[0]
}

export async function list(db, viewer, { status = null, sort = 'date' } = {}) {
  const { rows } = await db.query(
    `SELECT * FROM bookings WHERE ($1::text IS NULL OR customer_id=$1) AND ($2::text IS NULL OR status=$2)
     ORDER BY CASE WHEN $3='date' THEN day END ASC, CASE WHEN $3='-date' THEN day END DESC, id ASC`,
    [viewer.role === 'customer' ? viewer.id : null, status, sort])
  return rows
}

export async function updateSchedule(db, id, { date, makeup, shoot, room }) {
  const { rows } = await db.query(
    `UPDATE bookings SET day=$2,makeup_start=$3,makeup_end=$4,shoot_start=$5,shoot_end=$6,room=$7 WHERE id=$1 RETURNING *`,
    [id, date, makeup?.start ?? null, makeup?.end ?? null, shoot.start, shoot.end, room])
  return rows[0]
}
export async function updateFinalLink(db, id, link) {
  const { rows } = await db.query('UPDATE bookings SET final_file_link=$2 WHERE id=$1 RETURNING *', [id, link])
  return rows[0]
}
