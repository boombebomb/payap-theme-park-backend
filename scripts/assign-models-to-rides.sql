-- ============================================================================
-- Assign 3D Models to Rides
-- ============================================================================
-- หลังจากอัปโหลดไฟล์ไปยัง Supabase Storage แล้ว ใช้ SQL นี้เพื่ออัปเดท database
--
-- ⚠️ IMPORTANT: ต้องอัปโหลดไฟล์ไปยัง Supabase Storage ก่อน!
-- Bucket: ride-3d-models (public)
--
-- การอัปโหลด: ใช้ Supabase Dashboard → Storage → ride-3d-models
-- แล้ว copy public URL มาใช้ในคำสั่งด้านล่าง
-- ============================================================================

-- Base URL (เปลี่ยนตาม project ของคุณ)
-- https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/

-- ===== Kids Zone 1 =====

-- Carousel (ม้าหมุน) → Carnival Game Model
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/carnival-game.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000001';

-- Ball House (บ้านบอล) → Building Model
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/buildings/building2.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000002';

-- ===== Kids Zone 2 =====

-- Mini Train (รถไฟรางจิ๋ว) → Kiddie Coaster Model (เหมาะสมมาก!)
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/kiddie-coaster.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000003';

-- ===== Adventure Zone =====

-- Viking Ship (เรือไวกิ้ง) → Pirate Adventure Model (perfect!)
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/attractions/pirate-adventure.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000004';

-- Drop Tower (หอคอยทิ้งดิ่ง) → Space Adventure Model
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/space-adventure.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000005';

-- ===== 4D-3D Zone =====

-- 4D-3D Cinema → Building Model
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/buildings/building2.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000006';

-- ===== Roller Coaster Zone =====

-- Roller Coaster (รถไฟเหาะตีลังกา) → Kiddie Coaster Model (animated!)
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/kiddie-coaster.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000007';

-- ===== Bonus: เพิ่ม Ferris Wheel (optional) =====
-- ถ้าต้องการเพิ่มชิงช้าสวรรค์เป็นเครื่องเล่นใหม่

-- INSERT INTO rides (id, zone_id, name, extra_price, capacity_per_round, status, model_3d_url) VALUES
-- (
--   'c1000000-0000-0000-0000-000000000008',
--   'b1000000-0000-0000-0000-000000000001', -- Kids Zone 1
--   'Ferris Wheel (ชิงช้าสวรรค์)',
--   0.00,
--   0,
--   'active',
--   'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/ferris-wheel.glb'
-- );

-- ===== Verify Updates =====
SELECT
  r.id,
  z.name as zone_name,
  r.name as ride_name,
  CASE
    WHEN r.model_3d_url IS NOT NULL THEN '✅ มี Model'
    ELSE '❌ ยังไม่มี'
  END as has_model,
  r.model_3d_url
FROM rides r
JOIN zones z ON r.zone_id = z.id
ORDER BY z.name, r.name;

-- ===== ตรวจสอบว่า URL ถูกต้อง =====
SELECT
  name,
  model_3d_url,
  CASE
    WHEN model_3d_url LIKE '%ride-3d-models%' THEN '✅'
    ELSE '⚠️ URL ไม่ถูกต้อง'
  END as url_status
FROM rides
WHERE model_3d_url IS NOT NULL;
