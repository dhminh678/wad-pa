// Opening hours (weekday / weekend, TN §2.3). Owner: Minh.
// SCAFFOLD STUB: always inside opening hours. Signature fixed (TN §5.2):
//   checkOpeningHours(db, date, ranges) → { ok: true } | { ok: false, reason }
// Read the hours with admin/repo.js getSettings(db).
export async function checkOpeningHours(db, date, ranges) {
  return { ok: true }
}
