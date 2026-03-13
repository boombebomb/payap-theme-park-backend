-- =============================================================================
-- Migration 009: แก้ไข Foreign Key constraints หลัง rename schema
-- =============================================================================
-- หลังจาก rename inventory → attractions แล้ว
-- ต้องอัพเดท FK ที่ยังชี้ไปที่ schema เดิม
-- =============================================================================

-- ลบ FK constraint เดิมที่ชี้ไปที่ inventory.ride_rounds
ALTER TABLE booking.ride_reservations
  DROP CONSTRAINT IF EXISTS ride_reservations_ride_round_id_fkey;

-- สร้าง FK constraint ใหม่ที่ชี้ไปที่ attractions.ride_rounds
ALTER TABLE booking.ride_reservations
  ADD CONSTRAINT ride_reservations_ride_round_id_fkey
  FOREIGN KEY (ride_round_id) REFERENCES attractions.ride_rounds(id);

-- =============================================================================
-- เสร็จสิ้น! ตอนนี้ทุก FK ชี้ไปที่ attractions schema แล้ว
-- =============================================================================
