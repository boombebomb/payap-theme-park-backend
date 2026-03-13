-- ============================================================================
-- PayapPark Database Setup - Quick SQL Script
-- ============================================================================
-- Run this script in Supabase SQL Editor to create all tables
-- Database: PostgreSQL via Supabase
-- Schema: public (single schema)
-- ============================================================================

BEGIN;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. USERS & AUTHENTICATION
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  encrypted_password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'staff', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_sign_in_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  citizen_id VARCHAR(13),
  phone_number VARCHAR(20),
  address TEXT,
  line_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.otp_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  otp_hash VARCHAR(255) NOT NULL,
  otp_ref VARCHAR(20) UNIQUE NOT NULL,
  attempts INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_records_user_id ON public.otp_records(user_id);
CREATE INDEX IF NOT EXISTS idx_otp_records_otp_ref ON public.otp_records(otp_ref);
CREATE INDEX IF NOT EXISTS idx_otp_records_expires_at ON public.otp_records(expires_at);

-- ============================================================================
-- 2. PARK STRUCTURE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.zones(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  extra_price DECIMAL(10, 2) DEFAULT 0,
  capacity_per_round INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  model_3d_url VARCHAR(500),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rides_zone_id ON public.rides(zone_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON public.rides(status);

CREATE TABLE IF NOT EXISTS public.ride_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.rides(id) ON DELETE CASCADE,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  reserved_seats INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ride_rounds_ride_id ON public.ride_rounds(ride_id);
CREATE INDEX IF NOT EXISTS idx_ride_rounds_start_time ON public.ride_rounds(start_time);
CREATE INDEX IF NOT EXISTS idx_ride_rounds_status ON public.ride_rounds(status);

-- ============================================================================
-- 3. TICKETING
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ticket_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  min_age INTEGER,
  max_age INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. BOOKING & RESERVATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id),
  booking_no VARCHAR(20) UNIQUE NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'used', 'cancelled', 'expired')),
  payment_method VARCHAR(20) CHECK (payment_method IN ('promptpay', 'credit_card', 'cash')),
  payment_proof_url VARCHAR(500),
  qr_code_token VARCHAR(2000),
  visit_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_no ON public.bookings(booking_no);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_visit_date ON public.bookings(visit_date);

CREATE TABLE IF NOT EXISTS public.booking_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  ticket_type_id UUID NOT NULL REFERENCES public.ticket_types(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_items_booking_id ON public.booking_items(booking_id);

CREATE TABLE IF NOT EXISTS public.ride_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  ride_round_id UUID NOT NULL REFERENCES public.ride_rounds(id),
  seats INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ride_reservations_booking_id ON public.ride_reservations(booking_id);
CREATE INDEX IF NOT EXISTS idx_ride_reservations_ride_round_id ON public.ride_reservations(ride_round_id);

-- ============================================================================
-- 5. PAYMENTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  transaction_id VARCHAR(100) UNIQUE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('success', 'failed', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON public.payments(transaction_id);

-- ============================================================================
-- 6. OPERATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ticket_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  staff_id UUID NOT NULL REFERENCES public.users(id),
  result VARCHAR(20) NOT NULL CHECK (result IN ('valid', 'already_used', 'expired', 'invalid', 'wrong_date')),
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ticket_scans_booking_id ON public.ticket_scans(booking_id);
CREATE INDEX IF NOT EXISTS idx_ticket_scans_staff_id ON public.ticket_scans(staff_id);
CREATE INDEX IF NOT EXISTS idx_ticket_scans_scanned_at ON public.ticket_scans(scanned_at);

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Zones
INSERT INTO public.zones (id, name, description, status) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Adventure Zone', 'โซนผจญภัย สำหรับผู้กล้าที่ชอบความตื่นเต้น', 'open'),
  ('a0000000-0000-0000-0000-000000000002', 'Kids Zone 1', 'โซนเด็กเล็ก เหมาะสำหรับเด็กอายุ 3-8 ปี', 'open'),
  ('a0000000-0000-0000-0000-000000000003', 'Kids Zone 2', 'โซนเด็ก เครื่องเล่นสนุกสำหรับน้อง ๆ', 'open'),
  ('a0000000-0000-0000-0000-000000000004', 'Roller Coaster Zone', 'โซนรถไฟเหาะ ความเร็วและความตื่นเต้นสุดขีด', 'open'),
  ('a0000000-0000-0000-0000-000000000005', '4D-3D Zone', 'โซนภาพยนตร์ 4D-3D ประสบการณ์แบบเสมือนจริง', 'open')
ON CONFLICT (id) DO NOTHING;

-- Rides
INSERT INTO public.rides (zone_id, name, description, extra_price, capacity_per_round, status) VALUES
  ('a0000000-0000-0000-0000-000000000002', 'Carousel (ม้าหมุน)', 'ม้าหมุนคลาสสิก เหมาะสำหรับเด็กเล็ก', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000002', 'Ball House (บ้านบอล)', 'บ้านบอลขนาดใหญ่ ปลอดภัย สนุกสนาน', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000003', 'Mini Train (รถไฟรางจิ๋ว)', 'รถไฟน้อยวิ่งรอบสวน', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000001', 'Viking Ship (เรือไวกิ้ง)', 'เรือไวกิ้งแกว่งสูง รู้สึกเหมือนกำลังล่องทะเล', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000001', 'Drop Tower (หอคอยทิ้งดิ่ง)', 'หอคอยทิ้งดิ่งจากความสูง ทดสอบความกล้า', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000005', '4D-3D Cinema (โรงภาพยนตร์ 4D-3D)', 'โรงภาพยนตร์ 4 มิติ พร้อมเก้าอี้เคลื่อนไหว', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000004', 'Roller Coaster (รถไฟเหาะตีลังกา)', 'รถไฟเหาะความเร็วสูง ต้องจองรอบเวลาล่วงหน้า', 300, 20, 'active');

-- Ticket Types
INSERT INTO public.ticket_types (id, name, price, min_age, max_age) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'General (Adult)', 800, 12, 59),
  ('a1000000-0000-0000-0000-000000000002', 'Child', 400, 3, 11),
  ('a1000000-0000-0000-0000-000000000003', 'Senior', 400, 60, NULL),
  ('a1000000-0000-0000-0000-000000000004', 'Infant', 0, 0, 2)
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- List all tables
SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;

-- Count rows in seed tables
SELECT 'zones' as table_name, COUNT(*) as count FROM public.zones
UNION ALL SELECT 'rides', COUNT(*) FROM public.rides
UNION ALL SELECT 'ticket_types', COUNT(*) FROM public.ticket_types;

-- Show foreign keys
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'
ORDER BY tc.table_name;
