-- =============================================================================
-- Migration: เพิ่มตาราง otp_records + ticket_scans
-- =============================================================================
-- ตาราง 2 ตัวนี้จำเป็นสำหรับ:
--   1. OTP flow (ส่ง OTP + verify) → ใช้โดย Rust AuthService
--   2. QR Ticket scan records → ใช้โดย Rust QrTicketService
-- =============================================================================

-- ตาราง OTP — เก็บ OTP ที่ hash ด้วย bcrypt แล้ว
-- ใช้ร่วมกับ Rust AuthService: generateOTP → verifyOTP
CREATE TABLE IF NOT EXISTS booking.otp_records (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL,
    email varchar NOT NULL,
    otp_hash varchar NOT NULL,         -- bcrypt hash ของ OTP 6 หลัก (ไม่เก็บ plain text!)
    otp_ref varchar NOT NULL,          -- reference code ส่งให้ user เช่น "REF-abc12345"
    attempts integer DEFAULT 0,        -- จำนวนครั้งที่ใส่ผิด (ล็อคที่ 5 ครั้ง)
    expires_at timestamptz NOT NULL,   -- หมดอายุใน 5 นาที
    created_at timestamptz DEFAULT now(),
    CONSTRAINT otp_records_pkey PRIMARY KEY (id)
);

-- Index สำหรับ lookup OTP ด้วย otp_ref (ใช้บ่อยสุด)
CREATE INDEX IF NOT EXISTS idx_otp_records_ref ON booking.otp_records (otp_ref);

-- Index สำหรับ cleanup OTP เก่า
CREATE INDEX IF NOT EXISTS idx_otp_records_expires ON booking.otp_records (expires_at);


-- ตาราง Ticket Scan — บันทึกการ scan QR ที่ประตูทางเข้า
-- ใช้ร่วมกับ Rust QrTicketService: verifyTicket → บันทึกผล
CREATE TABLE IF NOT EXISTS booking.ticket_scans (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    booking_id uuid NOT NULL,
    staff_id uuid NOT NULL,            -- พนักงานที่ scan
    result varchar NOT NULL,           -- 'valid' | 'invalid' | 'already_used' | 'expired'
    scanned_at timestamptz DEFAULT now(),
    CONSTRAINT ticket_scans_pkey PRIMARY KEY (id),
    CONSTRAINT ticket_scans_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES booking.bookings(id)
);

-- Index สำหรับเช็คว่าตั๋วถูกใช้แล้วหรือยัง (query ที่ใช้บ่อย)
CREATE INDEX IF NOT EXISTS idx_ticket_scans_booking ON booking.ticket_scans (booking_id, result);
