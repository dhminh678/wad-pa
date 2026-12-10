// Starting data for `npm run seed` (TN §7). Owner: Tuấn.
// Every timestamp is fixed so two seeds give exactly the same rows.
// DEMO_ACCOUNTS is also read by test/helpers.js login(app, name) and listed in BACKEND.md.
export const DEMO_ACCOUNTS = Object.freeze({
  linh: { id: 'u-linh', email: 'linh@gradstudio.test', password: 'linh-demo', name: 'Nguyễn Thùy Linh', role: 'customer', skills: [] },
  customer2: { id: 'u-customer2', email: 'customer2@gradstudio.test', password: 'customer2-demo', name: 'Trần Minh Khang', role: 'customer', skills: [] },
  thao: { id: 'u-thao', email: 'thao@gradstudio.test', password: 'thao-demo', name: 'Thảo', role: 'admin', skills: [] },
  mai: { id: 'u-mai', email: 'mai@gradstudio.test', password: 'mai-demo', name: 'Mai', role: 'staff', skills: ['makeup'] },
  tuan: { id: 'u-tuan', email: 'tuan@gradstudio.test', password: 'tuan-demo', name: 'Tuấn', role: 'staff', skills: ['photo', 'edit'] },
  staff3: { id: 'u-staff3', email: 'staff3@gradstudio.test', password: 'staff3-demo', name: 'Hà', role: 'staff', skills: ['photo', 'edit'] },
  superadmin: { id: 'u-superadmin', email: 'superadmin@gradstudio.test', password: 'superadmin-demo', name: 'Superadmin', role: 'superadmin', skills: [] },
})

const at = (iso) => iso // ISO strings with +07:00; PostgreSQL stores them as timestamptz.
const ACCOUNTS_CREATED = at('2026-10-01T08:00:00+07:00')

const reminderBody = ({ id, date, makeup, makeupArtist, shoot, photographer, room }) => {
  const [year, month, day] = date.split('-')
  const makeupPart = makeup ? `makeup ${makeup} với ${makeupArtist}, ` : ''
  return `Nhắc lịch ${id} ngày ${day}/${month}/${year}: ${makeupPart}chụp ${shoot} với ${photographer} tại ${room} (GradStudio).`
}

export const seedData = Object.freeze({
  // Minutes from 00:00. Weekdays 08:00–20:00, weekend 07:30–20:00, reminders 24 h before (TN §2.10).
  settings: { openingMin: 480, closingMin: 1200, weekendOpeningMin: 450, weekendClosingMin: 1200, reminderHoursBefore: 24 },

  rooms: ['Phòng A', 'Phòng B', 'Phòng C'],

  // Mai is busy 08:00–12:00 on Saturday 24/10/2026 (brief §3, rubric R1).
  staffUnavailability: [
    { staffId: 'u-mai', day: '2026-10-24', startMin: 480, endMin: 720, reason: 'Lịch cá nhân' },
  ],

  services: [
    { id: 'svc-yearbook', name: 'Kỷ yếu lớp', fromPrice: 350000 },
    { id: 'svc-graduation', name: 'Tốt nghiệp', fromPrice: 1800000 },
    { id: 'svc-portrait', name: 'Chân dung/CV', fromPrice: 690000 },
  ],

  // TN §2.5 — only pkg-premium is fixed by the brief; the others are a team decision.
  packages: [
    { id: 'pkg-premium', serviceId: 'svc-graduation', name: 'Gói Tốt nghiệp Premium', shootMinutes: 120, editedPhotos: 30, price: 1800000, pricing: 'fixed', minHeadcount: null, maxHeadcount: null, includesMakeup: true },
    { id: 'pkg-graduation-group', serviceId: 'svc-graduation', name: 'Gói Tốt nghiệp Nhóm', shootMinutes: 180, editedPhotos: 45, price: 2600000, pricing: 'fixed', minHeadcount: null, maxHeadcount: null, includesMakeup: false },
    { id: 'pkg-yearbook-class', serviceId: 'svc-yearbook', name: 'Gói Kỷ yếu lớp', shootMinutes: 180, editedPhotos: 40, price: 350000, pricing: 'per_person', minHeadcount: 1, maxHeadcount: 60, includesMakeup: false },
    { id: 'pkg-yearbook-plus', serviceId: 'svc-yearbook', name: 'Gói Kỷ yếu lớp Plus', shootMinutes: 240, editedPhotos: 60, price: 450000, pricing: 'per_person', minHeadcount: 1, maxHeadcount: 60, includesMakeup: false },
    { id: 'pkg-portrait-basic', serviceId: 'svc-portrait', name: 'Gói Chân dung Cơ bản', shootMinutes: 60, editedPhotos: 8, price: 690000, pricing: 'fixed', minHeadcount: null, maxHeadcount: null, includesMakeup: false },
    { id: 'pkg-portrait-cv', serviceId: 'svc-portrait', name: 'Gói CV Chuyên nghiệp', shootMinutes: 90, editedPhotos: 12, price: 990000, pricing: 'fixed', minHeadcount: null, maxHeadcount: null, includesMakeup: false },
  ],

  // Extras have no price of their own (PO B1.6, B6.2).
  extras: [
    { id: 'extra-makeup', name: 'Makeup', price: 0 },
    { id: 'extra-costume', name: 'Thuê trang phục', price: 0 },
  ],

  reviews: [
    { id: 'review-1', customerName: 'Khách hàng', rating: 5, comment: 'Tư vấn rõ ràng' },
    { id: 'review-2', customerName: 'Lớp 12A3', rating: 5, comment: 'Lịch chụp kỷ yếu được sắp xếp gọn, ảnh giao đúng hẹn' },
    { id: 'review-3', customerName: 'Khách hàng chân dung', rating: 4, comment: 'Chụp nhanh, ảnh CV chỉnh tự nhiên' },
  ],

  samplePhotos: [
    { id: 'sample-graduation', alt: 'Ảnh minh họa chụp tốt nghiệp', url: '/assets/images/TotNghiep.jpg' },
    { id: 'sample-yearbook', alt: 'Ảnh minh họa chụp kỷ yếu lớp', url: '/assets/images/KyYeu.jpg' },
    { id: 'sample-portrait', alt: 'Ảnh minh họa chụp chân dung/CV', url: '/assets/images/ChanDung.jpg' },
  ],

  // proposals.makeup_artist / photographer hold the display names used by the API ("Mai", "Tuấn").
  conversations: [
    {
      id: 'conv-linh', customerId: 'u-linh', status: 'Đang tư vấn', day: '2026-10-24', updatedAt: at('2026-10-20T17:25:00+07:00'),
      messages: [
        { id: 'msg-1', sender: 'customer', body: 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?', createdAt: at('2026-10-20T17:20:00+07:00') },
      ],
      proposals: [
        { id: 'proposal-linh', status: 'pending', day: '2026-10-24', makeupStart: 780, makeupEnd: 840, shootStart: 840, shootEnd: 960, room: 'Phòng B', makeupArtist: 'Mai', photographer: 'Tuấn', createdAt: at('2026-10-20T17:25:00+07:00') },
      ],
    },
    {
      id: 'conv-1001', customerId: 'u-customer2', status: 'Đã chốt lịch', day: '2026-10-23', updatedAt: at('2026-10-14T10:10:00+07:00'),
      messages: [
        { id: 'msg-1001-1', sender: 'customer', body: 'Mình muốn chụp tốt nghiệp có makeup sáng thứ Sáu 23/10.', createdAt: at('2026-10-14T09:30:00+07:00') },
        { id: 'msg-1001-2', sender: 'admin', body: 'Studio đề xuất makeup 09:00–10:00 với Mai, chụp 10:00–12:00 với Tuấn tại Phòng A.', createdAt: at('2026-10-14T10:00:00+07:00') },
      ],
      proposals: [
        { id: 'proposal-1001', status: 'agreed', day: '2026-10-23', makeupStart: 540, makeupEnd: 600, shootStart: 600, shootEnd: 720, room: 'Phòng A', makeupArtist: 'Mai', photographer: 'Tuấn', createdAt: at('2026-10-14T10:00:00+07:00') },
      ],
    },
    {
      id: 'conv-1002', customerId: 'u-customer2', status: 'Đã chốt lịch', day: '2026-10-17', updatedAt: at('2026-10-10T15:10:00+07:00'),
      messages: [
        { id: 'msg-1002-1', sender: 'customer', body: 'Nhóm mình muốn chụp tốt nghiệp nhóm sáng thứ Bảy 17/10, không cần makeup.', createdAt: at('2026-10-10T14:30:00+07:00') },
        { id: 'msg-1002-2', sender: 'admin', body: 'Studio đề xuất chụp 09:00–12:00 với Hà tại Phòng C.', createdAt: at('2026-10-10T15:00:00+07:00') },
      ],
      proposals: [
        { id: 'proposal-1002', status: 'agreed', day: '2026-10-17', makeupStart: null, makeupEnd: null, shootStart: 540, shootEnd: 720, room: 'Phòng C', makeupArtist: null, photographer: 'Hà', createdAt: at('2026-10-10T15:00:00+07:00') },
      ],
    },
    {
      id: 'conv-1003', customerId: 'u-customer2', status: 'Đã chốt lịch', day: '2026-10-26', updatedAt: at('2026-10-21T11:10:00+07:00'),
      messages: [
        { id: 'msg-1003-1', sender: 'customer', body: 'Mình cần chụp chân dung làm CV sáng thứ Hai 26/10.', createdAt: at('2026-10-21T10:30:00+07:00') },
        { id: 'msg-1003-2', sender: 'admin', body: 'Studio đề xuất chụp 09:00–10:00 với Tuấn tại Phòng C.', createdAt: at('2026-10-21T11:00:00+07:00') },
      ],
      proposals: [
        { id: 'proposal-1003', status: 'agreed', day: '2026-10-26', makeupStart: null, makeupEnd: null, shootStart: 540, shootEnd: 600, room: 'Phòng C', makeupArtist: null, photographer: 'Tuấn', createdAt: at('2026-10-21T11:00:00+07:00') },
      ],
    },
  ],

  // customer2's bookings for every late step that needs no real gateway (TN §7). None touches 24/10.
  bookings: [
    {
      id: 'GS-1001', conversationId: 'conv-1001', proposalId: 'proposal-1001', customerId: 'u-customer2', packageId: 'pkg-premium', headcount: null,
      day: '2026-10-23', makeupStart: 540, makeupEnd: 600, shootStart: 600, shootEnd: 720, room: 'Phòng A',
      makeupArtistId: 'u-mai', photographerId: 'u-tuan', editorId: 'u-tuan', extras: [],
      status: 'Đã đặt lịch', paymentStatus: 'Đã cọc 30%', total: 1800000, deposit: 540000, remainingDue: 1260000, finalFileLink: '',
      createdAt: at('2026-10-14T10:15:00+07:00'),
    },
    {
      id: 'GS-1002', conversationId: 'conv-1002', proposalId: 'proposal-1002', customerId: 'u-customer2', packageId: 'pkg-graduation-group', headcount: null,
      day: '2026-10-17', makeupStart: null, makeupEnd: null, shootStart: 540, shootEnd: 720, room: 'Phòng C',
      makeupArtistId: null, photographerId: 'u-staff3', editorId: 'u-staff3', extras: [],
      status: 'Đã đặt lịch', paymentStatus: 'Đã thanh toán đủ', total: 2600000, deposit: 780000, remainingDue: 0, finalFileLink: '',
      createdAt: at('2026-10-10T15:15:00+07:00'),
    },
    {
      id: 'GS-1003', conversationId: 'conv-1003', proposalId: 'proposal-1003', customerId: 'u-customer2', packageId: 'pkg-portrait-basic', headcount: null,
      day: '2026-10-26', makeupStart: null, makeupEnd: null, shootStart: 540, shootEnd: 600, room: 'Phòng C',
      makeupArtistId: null, photographerId: 'u-tuan', editorId: 'u-tuan', extras: [],
      status: 'Chờ cọc 30%', paymentStatus: 'Chờ cọc', total: 690000, deposit: 207000, remainingDue: 483000, finalFileLink: '',
      createdAt: at('2026-10-21T11:15:00+07:00'),
    },
  ],

  // Static sample previews (storage_key NULL); uploaded previews get photo-2, photo-3, …
  photos: [
    { id: 'photo-1001-1', bookingId: 'GS-1001', title: 'Ảnh preview GS-1001 · 01', url: '/assets/images/TotNghiep.jpg', uploadedBy: 'u-tuan', createdAt: at('2026-10-23T13:00:00+07:00') },
    { id: 'photo-1001-2', bookingId: 'GS-1001', title: 'Ảnh preview GS-1001 · 02', url: '/assets/images/ChanDung.jpg', uploadedBy: 'u-tuan', createdAt: at('2026-10-23T13:01:00+07:00') },
    { id: 'photo-1001-3', bookingId: 'GS-1001', title: 'Ảnh preview GS-1001 · 03', url: '/assets/images/KyYeu.jpg', uploadedBy: 'u-tuan', createdAt: at('2026-10-23T13:02:00+07:00') },
    { id: 'photo-1002-1', bookingId: 'GS-1002', title: 'Ảnh preview GS-1002 · 01', url: '/assets/images/TotNghiep.jpg', uploadedBy: 'u-staff3', createdAt: at('2026-10-17T15:00:00+07:00') },
    { id: 'photo-1002-2', bookingId: 'GS-1002', title: 'Ảnh preview GS-1002 · 02', url: '/assets/images/KyYeu.jpg', uploadedBy: 'u-staff3', createdAt: at('2026-10-17T15:01:00+07:00') },
    { id: 'photo-1002-3', bookingId: 'GS-1002', title: 'Ảnh preview GS-1002 · 03', url: '/assets/images/ChanDung.jpg', uploadedBy: 'u-staff3', createdAt: at('2026-10-17T15:02:00+07:00') },
  ],

  selections: [
    { bookingId: 'GS-1002', photoId: 'photo-1002-1' },
    { bookingId: 'GS-1002', photoId: 'photo-1002-2' },
  ],

  // Payments that already went through (ids: "pay" + 12 hex digits).
  payments: [
    { id: 'pay100100000001', bookingId: 'GS-1001', kind: 'deposit', amount: 540000, status: 'Đã thanh toán', createdAt: at('2026-10-15T10:00:00+07:00'), expiresAt: at('2026-10-15T10:15:00+07:00'), receivedAt: at('2026-10-15T10:04:00+07:00') },
    { id: 'pay100200000001', bookingId: 'GS-1002', kind: 'deposit', amount: 780000, status: 'Đã thanh toán', createdAt: at('2026-10-11T09:00:00+07:00'), expiresAt: at('2026-10-11T09:15:00+07:00'), receivedAt: at('2026-10-11T09:05:00+07:00') },
    { id: 'pay100200000002', bookingId: 'GS-1002', kind: 'remaining', amount: 1820000, status: 'Đã thanh toán', createdAt: at('2026-10-18T09:00:00+07:00'), expiresAt: at('2026-10-18T09:15:00+07:00'), receivedAt: at('2026-10-18T09:06:00+07:00') },
  ],

  jobs: [
    { id: 'job-1001-makeup', bookingId: 'GS-1001', staffId: 'u-mai', work: 'Make-up', status: 'Hoàn thành' },
    { id: 'job-1001-photo', bookingId: 'GS-1001', staffId: 'u-tuan', work: 'Chụp ảnh', status: 'Hoàn thành' },
    { id: 'job-1001-edit', bookingId: 'GS-1001', staffId: 'u-tuan', work: 'Chỉnh ảnh', status: 'Chưa bắt đầu' },
    { id: 'job-1002-photo', bookingId: 'GS-1002', staffId: 'u-staff3', work: 'Chụp ảnh', status: 'Hoàn thành' },
    { id: 'job-1002-edit', bookingId: 'GS-1002', staffId: 'u-staff3', work: 'Chỉnh ảnh', status: 'Hoàn thành' },
  ],

  // GS-1001: due with APP_NOW=2026-10-23T14:00+07:00 (09:00 on 22/10). GS-1002: already sent.
  reminders: [
    {
      id: 'rem-1001-24h', bookingId: 'GS-1001', title: 'Nhắc lịch make-up và chụp trước 24 giờ',
      body: reminderBody({ id: 'GS-1001', date: '2026-10-23', makeup: '09:00–10:00', makeupArtist: 'Mai', shoot: '10:00–12:00', photographer: 'Tuấn', room: 'Phòng A' }),
      scheduledAt: at('2026-10-22T09:00:00+07:00'), recipient: 'customer2@gradstudio.test', emailStatus: 'Chờ gửi', sentAt: null,
    },
    {
      id: 'rem-1002-24h', bookingId: 'GS-1002', title: 'Nhắc lịch chụp trước 24 giờ',
      body: reminderBody({ id: 'GS-1002', date: '2026-10-17', shoot: '09:00–12:00', photographer: 'Hà', room: 'Phòng C' }),
      scheduledAt: at('2026-10-16T09:00:00+07:00'), recipient: 'customer2@gradstudio.test', emailStatus: 'Đã gửi', sentAt: at('2026-10-16T09:01:00+07:00'),
    },
  ],

  accountsCreatedAt: ACCOUNTS_CREATED,
})
