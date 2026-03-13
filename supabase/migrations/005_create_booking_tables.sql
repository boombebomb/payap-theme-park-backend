-- =============================================================================
-- Migration 005: สร้างตาราง booking schema
-- =============================================================================
-- 7 ตาราง: ticket_types, bookings, booking_items, ride_reservations,
--           payments, ticket_scans, otp_records
--
-- booking schema เก็บข้อมูลทุกอย่างที่เกี่ยวกับ "การซื้อตั๋ว"
-- ตั้งแต่เลือกตั๋ว → จ่ายเงิน → ได้ QR → scan เข้าสวนสนุก
-- =============================================================================

-- ประเภทตั๋ว (General Adult, Child, Senior, Infant)
CREATE TABLE IF NOT EXISTS booking.ticket_types (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name      VARCHAR(50) NOT NULL,     -- เช่น "General (Adult)"
  price     DECIMAL(10,2) NOT NULL,   -- ราคา (บาท)
  min_age   INT,                       -- อายุขั้นต่ำสำหรับตั๋วประเภทนี้
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- การจองตั๋ว (1 booking = หลาย items + หลาย ride reservations)
CREATE TABLE IF NOT EXISTS booking.bookings (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(id),
  booking_no        VARCHAR(20) UNIQUE NOT NULL,  -- "BK-YYYYMMDD-NNN"
  total_amount      DECIMAL(10,2) NOT NULL,
  status            VARCHAR(20) NOT NULL DEFAULT 'pending_payment',
                    -- สถานะ: pending_payment → paid → used / cancelled / expired
  payment_method    VARCHAR(20),                   -- promptpay
  payment_proof_url VARCHAR(500),                  -- URL สลิปจ่ายเงิน
  qr_code_token     VARCHAR(2000),                 -- JWT token สำหรับ QR
  visit_date        DATE NOT NULL,                 -- วันที่เข้าใช้
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- รายการตั๋วแต่ละชนิดในการจอง (1 booking : N items)
CREATE TABLE IF NOT EXISTS booking.booking_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id      UUID NOT NULL REFERENCES booking.bookings(id) ON DELETE CASCADE,
  ticket_type_id  UUID NOT NULL REFERENCES booking.ticket_types(id),
  quantity        INT NOT NULL,
  unit_price      DECIMAL(10,2) NOT NULL,  -- snapshot ราคา ณ ตอนจอง
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- การจองที่นั่งเครื่องเล่น (1 booking : N ride_reservations)
CREATE TABLE IF NOT EXISTS booking.ride_reservations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id      UUID NOT NULL REFERENCES booking.bookings(id) ON DELETE CASCADE,
  ride_round_id   UUID NOT NULL REFERENCES inventory.ride_rounds(id),
  seats           INT NOT NULL,
  status          VARCHAR(20) DEFAULT 'confirmed',  -- confirmed / cancelled
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- บันทึกการชำระเงิน
CREATE TABLE IF NOT EXISTS booking.payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id      UUID NOT NULL REFERENCES booking.bookings(id),
  transaction_id  VARCHAR(100) UNIQUE,  -- รหัส transaction จาก payment gateway
  amount          DECIMAL(10,2) NOT NULL,
  status          VARCHAR(20) NOT NULL,  -- success / failed
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- บันทึกการ scan QR ที่ประตู
CREATE TABLE IF NOT EXISTS booking.ticket_scans (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  UUID NOT NULL REFERENCES booking.bookings(id),
  staff_id    UUID NOT NULL REFERENCES public.profiles(id),
  result      VARCHAR(20) NOT NULL,  -- valid / already_used / expired / invalid
  scanned_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- บันทึก OTP — hash ด้วย bcrypt ก่อนเก็บ (ห้ามเก็บ plaintext!)
CREATE TABLE IF NOT EXISTS booking.otp_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id),
  email       VARCHAR(255) NOT NULL,
  otp_hash    VARCHAR(255) NOT NULL,   -- bcrypt hash ของ OTP 6 หลัก
  otp_ref     VARCHAR(20) UNIQUE,      -- Reference code แสดงให้ user
  attempts    INT DEFAULT 0,            -- จำนวนครั้งที่ใส่ผิด (ล็อคที่ 5)
  expires_at  TIMESTAMP WITH TIME ZONE NOT NULL,  -- หมดอายุ 5 นาทีหลังสร้าง
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes สำหรับ query ที่ใช้บ่อย
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON booking.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON booking.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_visit_date ON booking.bookings(visit_date);
CREATE INDEX IF NOT EXISTS idx_booking_items_booking_id ON booking.booking_items(booking_id);
CREATE INDEX IF NOT EXISTS idx_ride_reservations_booking_id ON booking.ride_reservations(booking_id);
CREATE INDEX IF NOT EXISTS idx_ride_reservations_ride_round_id ON booking.ride_reservations(ride_round_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON booking.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_ticket_scans_booking_id ON booking.ticket_scans(booking_id);
CREATE INDEX IF NOT EXISTS idx_otp_records_otp_ref ON booking.otp_records(otp_ref);
CREATE INDEX IF NOT EXISTS idx_otp_records_user_id ON booking.otp_records(user_id);
