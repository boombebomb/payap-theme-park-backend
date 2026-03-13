-- Update Rides with 3D Model URLs after uploading to Supabase Storage
-- Run this in Supabase SQL Editor after uploading models

-- Update Roller Coaster rides
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb'
WHERE name ILIKE '%coaster%' OR name ILIKE '%roller%';

-- Update Ferris Wheel rides
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/ferris-wheel/model.glb'
WHERE name ILIKE '%ferris%' OR name ILIKE '%wheel%';

-- Update Carousel rides
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/carousel/model.glb'
WHERE name ILIKE '%carousel%' OR name ILIKE '%merry%';

-- Update Water Splash rides
UPDATE rides
SET model_3d_url = 'https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/water-splash/model.glb'
WHERE name ILIKE '%splash%' OR name ILIKE '%water%';

-- Verify updates
SELECT id, name, model_3d_url
FROM rides
WHERE model_3d_url IS NOT NULL
ORDER BY name;
