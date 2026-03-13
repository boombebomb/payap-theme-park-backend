-- ============================================================================
-- Supabase Storage Setup for 3D Models
-- ============================================================================
-- Run this script in Supabase SQL Editor or via MCP

-- Step 1: Create public bucket for 3D models
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ride-3d-models',
  'ride-3d-models',
  true, -- Public access (so Three.js can load directly)
  52428800, -- 50MB limit
  ARRAY[
    'model/gltf-binary',
    'model/gltf+json',
    'application/octet-stream',
    'model/obj',
    'model/fbx'
  ]
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY[
    'model/gltf-binary',
    'model/gltf+json',
    'application/octet-stream',
    'model/obj',
    'model/fbx'
  ];

-- Step 2: Set RLS policies for bucket (allow public read, authenticated write)
CREATE POLICY "Public can view 3D models"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'ride-3d-models');

CREATE POLICY "Authenticated users can upload 3D models"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'ride-3d-models');

CREATE POLICY "Authenticated users can update their 3D models"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'ride-3d-models');

CREATE POLICY "Authenticated users can delete 3D models"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'ride-3d-models');

-- Step 3: Verify bucket exists
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id = 'ride-3d-models';
