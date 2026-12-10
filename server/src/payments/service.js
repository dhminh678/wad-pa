// payments.service (TN §5.2). Owner: Phúc. SCAFFOLD STUB with the fixed signature.
// assertNoPendingPayment(db, bookingId): throws 409 "Khách đang thanh toán đến HH:MM" when a
// payment of this booking is still pending and not expired; otherwise returns nothing.
export async function assertNoPendingPayment(db, bookingId) {
}
