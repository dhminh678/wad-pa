-- GradStudio PA#4 schema (PostgreSQL 17) — copied from TN Phụ lục A.
-- seed.js drops the public schema, runs this file, then loads seedData.js.
-- Columns/indexes may be added; existing names must not change.

CREATE TABLE users (
  id            text PRIMARY KEY,                 -- u-linh, u-thao, u-mai, ...
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  name          text NOT NULL UNIQUE,             -- tên hiển thị dùng trong clash-check ("Mai")
  role          text NOT NULL CHECK (role IN ('customer','admin','staff','superadmin')),
  skills        text[] NOT NULL DEFAULT '{}',     -- staff: makeup | photo | edit
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE revoked_tokens (jti text PRIMARY KEY, expires_at timestamptz NOT NULL);
CREATE TABLE settings (                           -- đúng 1 dòng
  id int PRIMARY KEY CHECK (id = 1),
  opening_min smallint NOT NULL, closing_min smallint NOT NULL,
  weekend_opening_min smallint NOT NULL, weekend_closing_min smallint NOT NULL,
  reminder_hours_before smallint NOT NULL
);
CREATE TABLE rooms (name text PRIMARY KEY);
CREATE TABLE staff_unavailability (
  id serial PRIMARY KEY, staff_id text NOT NULL REFERENCES users(id),
  day date NOT NULL, start_min smallint NOT NULL, end_min smallint NOT NULL, reason text
);
-- position: display order in the catalogue (added column, TN Phụ lục A allows new columns)
CREATE TABLE services (id text PRIMARY KEY, name text NOT NULL, from_price integer NOT NULL, position smallint NOT NULL DEFAULT 0);
CREATE TABLE packages (
  id text PRIMARY KEY, service_id text NOT NULL REFERENCES services(id), name text NOT NULL,
  shoot_minutes smallint NOT NULL, edited_photos smallint NOT NULL,
  price integer NOT NULL, pricing text NOT NULL CHECK (pricing IN ('fixed','per_person')),
  min_headcount smallint, max_headcount smallint, includes_makeup boolean NOT NULL DEFAULT false,
  position smallint NOT NULL DEFAULT 0
);
CREATE TABLE extras  (id text PRIMARY KEY, name text NOT NULL, price integer NOT NULL DEFAULT 0, position smallint NOT NULL DEFAULT 0);
CREATE TABLE reviews (id text PRIMARY KEY, customer_name text NOT NULL, rating smallint NOT NULL, comment text NOT NULL, position smallint NOT NULL DEFAULT 0);
CREATE TABLE sample_photos (id text PRIMARY KEY, alt text NOT NULL, url text NOT NULL, position smallint NOT NULL DEFAULT 0);

CREATE TABLE conversations (
  id text PRIMARY KEY, customer_id text NOT NULL REFERENCES users(id),
  status text NOT NULL CHECK (status IN ('Chưa trả lời','Đang tư vấn','Đã chốt lịch','Hoàn thành')),
  day date, request jsonb,                        -- yêu cầu mới nhất của khách
  block_reason text,                              -- createBookingBlockedReason
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE messages (
  id text PRIMARY KEY, conversation_id text NOT NULL REFERENCES conversations(id),
  sender text NOT NULL CHECK (sender IN ('customer','admin')), body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE proposals (
  id text PRIMARY KEY, conversation_id text NOT NULL REFERENCES conversations(id),
  status text NOT NULL CHECK (status IN ('pending','agreed','declined','superseded')),
  day date NOT NULL, makeup_start smallint, makeup_end smallint,
  shoot_start smallint NOT NULL, shoot_end smallint NOT NULL, room text NOT NULL REFERENCES rooms(name),
  makeup_artist text, photographer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE bookings (
  id text PRIMARY KEY,                            -- GS-<n>
  conversation_id text NOT NULL UNIQUE REFERENCES conversations(id),   -- 1 hội thoại ↔ 1 booking
  proposal_id text NOT NULL REFERENCES proposals(id),
  customer_id text NOT NULL REFERENCES users(id),
  package_id text NOT NULL REFERENCES packages(id),
  headcount smallint,
  day date NOT NULL,
  makeup_start smallint, makeup_end smallint, shoot_start smallint NOT NULL, shoot_end smallint NOT NULL,
  room text NOT NULL REFERENCES rooms(name),
  makeup_artist_id text REFERENCES users(id), photographer_id text NOT NULL REFERENCES users(id), editor_id text NOT NULL REFERENCES users(id),
  extras text[] NOT NULL DEFAULT '{}',
  status text NOT NULL CHECK (status IN ('Chờ cọc 30%','Đã đặt lịch','Hoàn thành','Đã hủy')),
  payment_status text NOT NULL CHECK (payment_status IN ('Chờ cọc','Đã nhận cọc, chờ đổi giờ','Đã cọc 30%','Đã thanh toán đủ')),
  total integer NOT NULL, deposit integer NOT NULL, remaining_due integer NOT NULL,
  final_file_link text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE SEQUENCE booking_seq START 1024;
CREATE TABLE photos (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id), title text NOT NULL,
  url text NOT NULL, storage_key text,            -- NULL = ảnh mẫu tĩnh
  uploaded_by text REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE booking_selection (booking_id text NOT NULL REFERENCES bookings(id), photo_id text NOT NULL REFERENCES photos(id), PRIMARY KEY (booking_id, photo_id));
CREATE TABLE payments (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id),
  kind text NOT NULL CHECK (kind IN ('deposit','remaining')), amount integer NOT NULL,
  status text NOT NULL CHECK (status IN ('Chờ thanh toán','Đã thanh toán','Thất bại')),
  expires_at timestamptz NOT NULL, received_late boolean NOT NULL DEFAULT false,
  received_at timestamptz, raw_result jsonb, created_at timestamptz NOT NULL DEFAULT now()
);
-- tối đa MỘT khoản đang chờ cho mỗi (booking, kind): chặn tạo trùng khi mở nhiều tab
CREATE UNIQUE INDEX payments_one_pending ON payments (booking_id, kind) WHERE status = 'Chờ thanh toán';
CREATE TABLE jobs (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id), staff_id text NOT NULL REFERENCES users(id),
  work text NOT NULL CHECK (work IN ('Make-up','Chụp ảnh','Chỉnh ảnh')),
  status text NOT NULL DEFAULT 'Chưa bắt đầu' CHECK (status IN ('Chưa bắt đầu','Đang làm','Hoàn thành')),
  UNIQUE (booking_id, work)
);
CREATE TABLE reminders (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id), title text NOT NULL, body text NOT NULL,
  scheduled_at timestamptz NOT NULL, recipient text NOT NULL,
  email_status text NOT NULL DEFAULT 'Chờ gửi' CHECK (email_status IN ('Chờ gửi','Đã gửi','Gửi lỗi')),
  superseded boolean NOT NULL DEFAULT false, sent_at timestamptz
);
CREATE SEQUENCE conv_seq START 100;  CREATE SEQUENCE msg_seq START 2;  CREATE SEQUENCE photo_seq START 2;
CREATE SEQUENCE admin_seq START 2;
