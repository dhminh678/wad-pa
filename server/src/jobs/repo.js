// jobs.repo (TN §2.7, §5.2). Owner: Phúc.
export async function insertJobs(db, jobs) {
  for (const job of jobs) {
    await db.query(
      `INSERT INTO jobs (id, booking_id, staff_id, work, status)
       VALUES ($1, $2, $3, $4, 'Chưa bắt đầu')
       ON CONFLICT (booking_id, work) DO NOTHING`,
      [job.id, job.bookingId, job.staffId, job.work],
    )
  }
}

export async function updateJobStaff(db, bookingId, work, staffId) {
  await db.query(
    `UPDATE jobs
        SET staff_id = $3
      WHERE booking_id = $1 AND work = $2 AND staff_id IS DISTINCT FROM $3`,
    [bookingId, work, staffId],
  )
}
