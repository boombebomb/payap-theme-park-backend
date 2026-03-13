-- =============================================================================
-- Migration 003: สร้างตาราง public.profiles
-- =============================================================================
-- ตารางนี้ขยายข้อมูลจาก auth.users (1:1 relationship)
-- เก็บข้อมูลส่วนตัว: ชื่อ, เบอร์โทร, บัตรประชาชน, role
-- role กำหนดสิทธิ์: member (ซื้อตั๋ว), staff (scan QR), admin (จัดการระบบ)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name    VARCHAR(100),
  last_name     VARCHAR(100),
  citizen_id    VARCHAR(13),         -- เลขบัตรประชาชน 13 หลัก (KYC)
  phone_number  VARCHAR(20),
  address       TEXT,
  line_id       VARCHAR(100),        -- LINE ID สำหรับติดต่อ
  role          VARCHAR(20) DEFAULT 'member',  -- member / staff / admin
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index สำหรับค้นหาตาม role (admin panel)
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
