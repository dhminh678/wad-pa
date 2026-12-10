// R1 clash engine. Owner: Minh.
// SCAFFOLD STUB: always "free" until Minh lands R1 (Ngày 2, 12:00). Signature is fixed (TN §5.2):
//   checkSlot(db, { date, makeup, shoot, room, makeupArtist, photographer, excludeBookingId })
//     → { ok: true } | { ok: false, field, reason, suggestions }
export async function checkSlot(db, slot) {
  return { ok: true }
}
