# Supabase Storage Setup for 3D Models

**Last Updated**: 2026-03-10

---

## 📦 Step 1: Create Storage Bucket

### Using Supabase Dashboard

1. Go to Supabase Dashboard → **Storage**
2. Click **New Bucket**
3. Fill in:
   - **Name**: `ride-3d-models`
   - **Public bucket**: ✅ Yes (เพื่อให้ Three.js โหลดได้โดยตรง)
   - **File size limit**: 50 MB (เพียงพอสำหรับ 3D models)
   - **Allowed MIME types**:
     - `model/gltf-binary` (.glb)
     - `model/gltf+json` (.gltf)
     - `application/octet-stream` (.fbx, .obj)

### Using SQL (Alternative)

```sql
-- Create public bucket for 3D models
INSERT INTO storage.buckets (id, name, public)
VALUES ('ride-3d-models', 'ride-3d-models', true);

-- Set CORS policy to allow Three.js to load models
UPDATE storage.buckets
SET file_size_limit = 52428800, -- 50MB
    allowed_mime_types = ARRAY[
        'model/gltf-binary',
        'model/gltf+json',
        'application/octet-stream',
        'model/obj',
        'model/fbx'
    ]
WHERE id = 'ride-3d-models';
```

---

## 📂 Step 2: Folder Structure in Bucket

```
ride-3d-models/
├── roller-coaster/
│   ├── model.glb
│   └── textures/
│       ├── base_color.png
│       └── normal_map.png
├── ferris-wheel/
│   └── model.glb
├── carousel/
│   └── model.glb
└── water-splash/
    └── model.glb
```

---

## 🔗 Step 3: Get Public URL Format

Supabase Storage public URL format:
```
https://{project-ref}.supabase.co/storage/v1/object/public/{bucket-name}/{file-path}
```

Example:
```
https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb
```

---

## 📤 Step 4: Upload 3D Models

### Method 1: Using Supabase Dashboard (UI)

1. Go to **Storage** → `ride-3d-models`
2. Click **Upload file**
3. Select your `.glb` or `.gltf` files
4. Copy the public URL

### Method 2: Using Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to project
supabase link --project-ref YOUR_PROJECT_REF

# Upload file
supabase storage upload ride-3d-models/roller-coaster/model.glb ./path/to/model.glb
```

### Method 3: Using JavaScript SDK (For Admin Panel)

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Admin key for uploads
);

// Upload file
const { data, error } = await supabase.storage
  .from('ride-3d-models')
  .upload('roller-coaster/model.glb', file, {
    contentType: 'model/gltf-binary',
    upsert: true,
  });

// Get public URL
const { data: { publicUrl } } = supabase.storage
  .from('ride-3d-models')
  .getPublicUrl('roller-coaster/model.glb');

console.log(publicUrl);
// https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb
```

---

## 💾 Step 5: Save URLs to Database

After uploading to Supabase Storage, update the database:

```sql
-- Update Ride with 3D model URL
UPDATE rides
SET model_3d_url = 'https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb'
WHERE name = 'Thunder Coaster';

UPDATE rides
SET model_3d_url = 'https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/ferris-wheel/model.glb'
WHERE name = 'Ferris Wheel';

UPDATE rides
SET model_3d_url = 'https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/carousel/model.glb'
WHERE name = 'Magic Carousel';
```

Or using Backend API:

```bash
# Using curl
curl -X PATCH http://localhost:3000/api/rides/{ride-id} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {admin-token}" \
  -d '{
    "model_3d_url": "https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb"
  }'
```

---

## 🔐 Step 6: Setup CORS (if needed)

Supabase Storage should already have CORS enabled, but if you get errors:

```sql
-- Enable CORS for storage bucket
UPDATE storage.buckets
SET cors = jsonb_build_array(
  jsonb_build_object(
    'allowed_origins', jsonb_build_array('http://localhost:3000', 'https://yourdomain.com'),
    'allowed_methods', jsonb_build_array('GET', 'HEAD'),
    'allowed_headers', jsonb_build_array('*'),
    'max_age', 3600
  )
)
WHERE id = 'ride-3d-models';
```

---

## 🎨 Step 7: Test Loading 3D Model in Frontend

```typescript
import { useGLTF } from '@react-three/drei';

function RideModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

// Usage
<RideModel url="https://abcdefghijk.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb" />
```

---

## 📊 Recommended 3D Model Formats

| Format | File Size | Support | Recommended |
|--------|-----------|---------|-------------|
| `.glb` | Small (binary) | ✅ Best | ⭐⭐⭐⭐⭐ |
| `.gltf` | Larger (JSON + textures) | ✅ Good | ⭐⭐⭐⭐ |
| `.fbx` | Medium | ⚠️ Needs plugin | ⭐⭐⭐ |
| `.obj` | Large | ⚠️ No animations | ⭐⭐ |

**Best Practice**: Use `.glb` (binary glTF) for web performance.

---

## 🔄 Typical Workflow

1. **Designer** creates 3D model in Blender/Maya
2. **Export as `.glb`** (optimized for web)
3. **Upload to Supabase Storage** (`ride-3d-models` bucket)
4. **Copy public URL** from Supabase
5. **Update Ride in database** with `model_3d_url`
6. **Frontend automatically loads** the model from URL

---

## 🚨 Common Issues

### 1. CORS Error
**Error**: `Cross-origin request blocked`
**Fix**: Enable public bucket or set CORS policy

### 2. File Too Large
**Error**: `File size exceeds limit`
**Fix**:
- Compress textures (use JPEG instead of PNG)
- Reduce polygon count in Blender
- Use Draco compression for `.glb` files

### 3. Model Not Loading
**Error**: `Failed to load model`
**Fix**:
- Check URL is publicly accessible (test in browser)
- Verify MIME type is correct
- Check Three.js console for detailed error

---

## 📚 Resources

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Three.js GLTF Loader](https://threejs.org/docs/#examples/en/loaders/GLTFLoader)
- [glTF Viewer (Test models)](https://gltf-viewer.donmccurdy.com/)
- [Blender to glTF Export Guide](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html)

---

**Next Step**: Create API endpoint and Frontend component to load models dynamically from database.
