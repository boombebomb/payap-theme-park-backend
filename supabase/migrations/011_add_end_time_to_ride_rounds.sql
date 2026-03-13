-- =============================================================================
-- Migration 011: เพิ่ม end_time column ให้ ride_rounds (ถ้ายังไม่มี)
-- =============================================================================
-- Roller Coaster แต่ละรอบมีเวลาเริ่ม-สิ้นสุด
-- ตัวอย่าง: 10:00-10:10, 10:30-10:40 (แต่ละรอบใช้เวลา 10 นาที)
-- =============================================================================

-- เพิ่ม end_time column (ถ้ายังไม่มี)
ALTER TABLE attractions.ride_rounds
  ADD COLUMN IF NOT EXISTS end_time TIMESTAMP WITH TIME ZONE;

-- Update end_time สำหรับ records ที่มีอยู่แล้ว (ถ้า end_time เป็น NULL)
-- สมมติว่าแต่ละรอบใช้เวลา 10 นาที
UPDATE attractions.ride_rounds
SET end_time = start_time + interval '10 minutes'
WHERE end_time IS NULL;

-- ทำให้ end_time เป็น NOT NULL (ถ้ายังไม่ได้ตั้งค่า)
ALTER TABLE attractions.ride_rounds
  ALTER COLUMN end_time SET NOT NULL;

-- เพิ่ม constraint ให้ end_time > start_time
ALTER TABLE attractions.ride_rounds
  ADD CONSTRAINT ride_rounds_end_time_after_start_time
  CHECK (end_time > start_time);

-- =============================================================================
-- เสร็จสิ้น!
-- =============================================================================
