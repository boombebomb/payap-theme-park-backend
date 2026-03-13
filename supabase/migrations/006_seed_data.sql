-- =============================================================================
-- Migration 006: Seed Data — ข้อมูลเริ่มต้นสำหรับ development
-- =============================================================================
-- สร้างข้อมูลตัวอย่าง:
--   4 ประเภทตั๋ว, 6 โซน, 7 เครื่องเล่น, รอบเครื่องเล่นสำหรับ Roller Coaster
-- =============================================================================

-- ===== ประเภทตั๋ว =====
-- ตามเอกสาร: Adult(≥12)=800฿, Child(3-11)/Senior(≥60)=400฿, Infant(<3)=Free
INSERT INTO booking.ticket_types (id, name, price) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'General (Adult)', 800.00),
  ('a1000000-0000-0000-0000-000000000002', 'Child (3-11)', 400.00),
  ('a1000000-0000-0000-0000-000000000003', 'Senior (60+)', 400.00),
  ('a1000000-0000-0000-0000-000000000004', 'Infant (0-2)', 0.00)
ON CONFLICT (id) DO NOTHING;

-- ===== โซนของสวนสนุก =====
-- 6 โซนตามเอกสาร:
--   1. Kids Zone 1: ม้าหมุน, บ้านบอล
--   2. Kids Zone 2: รถไฟรางจิ๋ว
--   3. Adventure Zone: เรือไวกิ้ง, หอคอยทิ้งดิ่ง
--   4. Roller Coaster Zone: รถไฟเหาะตีลังกา (ต้องจอง)
--   5. 4D-3D Zone: โรงภาพยนตร์ 4D-3D
--   6. Cafe Zone: ร้านอาหาร/เครื่องดื่ม
INSERT INTO attractions.zones (id, name, description, status) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Kids Zone 1', 'โซนเด็กเล็ก 1 — ม้าหมุน, บ้านบอล', 'open'),
  ('b1000000-0000-0000-0000-000000000002', 'Kids Zone 2', 'โซนเด็กเล็ก 2 — รถไฟรางจิ๋ว', 'open'),
  ('b1000000-0000-0000-0000-000000000003', 'Adventure Zone', 'โซนผจญภัย — เรือไวกิ้ง, หอคอยทิ้งดิ่ง', 'open'),
  ('b1000000-0000-0000-0000-000000000004', 'Roller Coaster Zone', 'โซนรถไฟเหาะ — รถไฟเหาะตีลังกา (ต้องจองรอบ)', 'open'),
  ('b1000000-0000-0000-0000-000000000005', '4D-3D Zone', 'โซนภาพยนตร์ — โรงภาพยนตร์ 4D-3D', 'open'),
  ('b1000000-0000-0000-0000-000000000006', 'Cafe Zone', 'โซนร้านอาหาร — ร้านอาหาร/เครื่องดื่ม', 'open')
ON CONFLICT (id) DO NOTHING;

-- ===== เครื่องเล่น =====
-- แบ่งเป็น 2 ประเภท:
--   TYPE 1 (General Admission): ไม่ต้องจอง, extra_price=0, capacity=0 (ไม่จำกัด)
--   TYPE 2 (Ride Reservation): ต้องจอง, มี extra_price + capacity_per_round

-- ===== TYPE 1: General Admission Rides (ไม่ต้องจอง) =====
-- Kids Zone 1
INSERT INTO attractions.rides (id, zone_id, name, extra_price, capacity_per_round, status) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'Carousel (ม้าหมุน)', 0.00, 0, 'active'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000001', 'Ball House (บ้านบอล)', 0.00, 0, 'active')
ON CONFLICT (id) DO NOTHING;

-- Kids Zone 2
INSERT INTO attractions.rides (id, zone_id, name, extra_price, capacity_per_round, status) VALUES
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000002', 'Mini Train (รถไฟรางจิ๋ว)', 0.00, 0, 'active')
ON CONFLICT (id) DO NOTHING;

-- Adventure Zone
INSERT INTO attractions.rides (id, zone_id, name, extra_price, capacity_per_round, status) VALUES
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000003', 'Viking Ship (เรือไวกิ้ง)', 0.00, 0, 'active'),
  ('c1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000003', 'Drop Tower (หอคอยทิ้งดิ่ง)', 0.00, 0, 'active')
ON CONFLICT (id) DO NOTHING;

-- 4D-3D Zone
INSERT INTO attractions.rides (id, zone_id, name, extra_price, capacity_per_round, status) VALUES
  ('c1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000005', '4D-3D Cinema (โรงภาพยนตร์ 4D-3D)', 0.00, 0, 'active')
ON CONFLICT (id) DO NOTHING;

-- ===== TYPE 2: Ride Reservation (ต้องจอง) =====
-- Roller Coaster Zone — เครื่องเล่นเดียวที่ต้องจอง
INSERT INTO attractions.rides (id, zone_id, name, extra_price, capacity_per_round, status) VALUES
  ('c1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000004', 'Roller Coaster (รถไฟเหาะตีลังกา)', 300.00, 20, 'active')
ON CONFLICT (id) DO NOTHING;

-- ===== รอบเครื่องเล่น (สำหรับ Roller Coaster เท่านั้น) =====
-- Roller Coaster — ทุก 30 นาที ตั้งแต่ 10:00-17:00 (วันนี้)
-- แต่ละรอบใช้เวลา 10 นาที (start_time → end_time)
INSERT INTO attractions.ride_rounds (ride_id, start_time, end_time, reserved_seats, status)
SELECT
  'c1000000-0000-0000-0000-000000000007',
  CURRENT_DATE + (interval '10 hours') + (n * interval '30 minutes'),
  CURRENT_DATE + (interval '10 hours') + (n * interval '30 minutes') + (interval '10 minutes'),
  0,
  'scheduled'
FROM generate_series(0, 13) AS n
ON CONFLICT DO NOTHING;

-- Roller Coaster — ทุก 30 นาที ตั้งแต่ 10:00-17:00 (พรุ่งนี้)
INSERT INTO attractions.ride_rounds (ride_id, start_time, end_time, reserved_seats, status)
SELECT
  'c1000000-0000-0000-0000-000000000007',
  (CURRENT_DATE + interval '1 day') + (interval '10 hours') + (n * interval '30 minutes'),
  (CURRENT_DATE + interval '1 day') + (interval '10 hours') + (n * interval '30 minutes') + (interval '10 minutes'),
  0,
  'scheduled'
FROM generate_series(0, 13) AS n
ON CONFLICT DO NOTHING;

-- ===== Test Users =====
-- ⚠️ IMPORTANT: ไม่สามารถสร้าง auth.users ใน migration ได้ (Supabase managed schema)
-- ต้องสร้างผ่าน Supabase Auth API หรือ Dashboard แทน
--
-- วิธีสร้าง test users:
-- 1. ไปที่ Supabase Dashboard → Authentication → Users
-- 2. กด "Add user" และสร้าง:
--    - admin@payappark.com (password: password123)
--    - staff@payappark.com (password: password123)
--    - member@payappark.com (password: password123)
-- 3. Copy user IDs จาก Dashboard
-- 4. Run SQL ด้านล่างเพื่อสร้าง profiles (แทน UUIDs ด้วย IDs จริง)
--
-- ตัวอย่าง SQL สำหรับสร้าง profiles:
--
-- INSERT INTO public.profiles (id, first_name, last_name, phone_number, role) VALUES
--   ('<uuid-from-dashboard-admin>', 'Admin', 'PayapPark', '0812345678', 'admin'),
--   ('<uuid-from-dashboard-staff>', 'Staff', 'Gate-1', '0823456789', 'staff'),
--   ('<uuid-from-dashboard-member>', 'สมชาย', 'ใจดี', '0834567890', 'member')
-- ON CONFLICT DO NOTHING;

-- =============================================================================
-- เสร็จสิ้น!
-- =============================================================================
