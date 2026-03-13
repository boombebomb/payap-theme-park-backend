-- =============================================================================
-- Migration 001: สร้าง Schemas ทั้งหมด
-- =============================================================================
-- PayapPark ใช้ 4 schemas แยก domain ชัดเจน:
--   auth        → Supabase จัดการ (users, sessions) — ห้ามแก้ไข!
--   public      → ข้อมูล profile ของ user
--   attractions → เครื่องเล่น, โซน, รอบ
--   booking     → การจอง, ตั๋ว, ชำระเงิน, OTP
-- =============================================================================

-- Supabase สร้าง `auth` และ `public` schemas ให้แล้ว
-- เราสร้างเพิ่มแค่ `attractions` กับ `booking`

CREATE SCHEMA IF NOT EXISTS attractions;
CREATE SCHEMA IF NOT EXISTS booking;

-- เปิด uuid-ossp extension สำหรับ gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
