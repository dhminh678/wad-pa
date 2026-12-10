// reminders.service (TN §2.8, §5.2). Owner: Phúc. SCAFFOLD STUBS with the fixed signatures.
export async function createFor(db, booking) {
}

export async function rebuildFor(db, booking) {
}

export async function cancelFor(db, bookingId) {
}

export async function listForBooking(db, bookingId) {
  return []
}

// Sends every due reminder once (scheduledAt ≤ appNow()); used by `npm run reminders`.
export async function runDueReminders() {
  return { sent: 0, failed: 0 }
}
