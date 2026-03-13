-- ============================================================================
-- Update Rides with LOCAL 3D Model URLs
-- ============================================================================
-- ใช้ไฟล์ local จาก /public/glb/ แทน Supabase Storage
-- Frontend จะโหลดจาก /glb/filename.glb
-- ============================================================================

-- ===== Kids Zone 1 =====

-- Carousel (ม้าหมุน) → Carnival Game Model
UPDATE rides
SET model_3d_url = '/glb/dae_bazaar_steampunk_carnival_game.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000001';

-- Ball House (บ้านบอล) → Building Model
UPDATE rides
SET model_3d_url = '/glb/lowpoly building2.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000002';

-- ===== Kids Zone 2 =====

-- Mini Train (รถไฟรางจิ๋ว) → Kiddie Coaster Model
UPDATE rides
SET model_3d_url = '/glb/animated_kiddie-coaster.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000003';

-- ===== Adventure Zone =====

-- Viking Ship (เรือไวกิ้ง) → Pirate Adventure Model
UPDATE rides
SET model_3d_url = '/glb/game_pirate_adventure_map.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000004';

-- Drop Tower (หอคอยทิ้งดิ่ง) → Space Adventure Model
UPDATE rides
SET model_3d_url = '/glb/space_adventure.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000005';

-- ===== 4D-3D Zone =====

-- 4D-3D Cinema → Building Model
UPDATE rides
SET model_3d_url = '/glb/free_isometric_cafe.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000006';

-- ===== Roller Coaster Zone =====

-- Roller Coaster (รถไฟเหาะตีลังกา) → Kiddie Coaster Model (animated!)
UPDATE rides
SET model_3d_url = '/glb/animated_kiddie-coaster.glb'
WHERE id = 'c1000000-0000-0000-0000-000000000007';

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
