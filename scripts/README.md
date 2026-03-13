# 3D Models Setup Scripts

Quick setup scripts for Supabase Storage and 3D Models integration.

---

## 🚀 Quick Start

### Option 1: Automatic Setup (Recommended)

```bash
cd scripts

# Step 1: Generate sample 3D models
node generate-simple-glb.js

# Step 2: Setup Supabase Storage bucket (via SQL)
# Run setup-3d-storage.sql in Supabase SQL Editor
# OR use Supabase CLI:
supabase db push --file ./setup-3d-storage.sql

# Step 3: Upload models (manual via Dashboard or script)
./upload-sample-3d-models.sh
```

### Option 2: Manual Setup (via Supabase Dashboard)

1. **Create Storage Bucket**
   - Go to Supabase Dashboard → Storage
   - Click "New Bucket"
   - Name: `ride-3d-models`
   - Public: ✅ Yes
   - File size limit: 50 MB

2. **Upload Models**
   - Generate models: `node generate-simple-glb.js`
   - Go to Storage → `ride-3d-models`
   - Create folders: `roller-coaster`, `ferris-wheel`, `carousel`
   - Upload `model.glb` to each folder

3. **Update Database**
   ```sql
   UPDATE rides
   SET model_3d_url = 'https://YOUR-PROJECT.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb'
   WHERE name ILIKE '%coaster%';
   ```

---

## 📁 Files

| File | Purpose |
|------|---------|
| `setup-3d-storage.sql` | Creates Supabase Storage bucket |
| `generate-simple-glb.js` | Generates test 3D models (GLB format) |
| `upload-sample-3d-models.sh` | Uploads models to Supabase Storage |

---

## 🎨 Using Real 3D Models

Replace generated models with real ones:

### Where to Get Free Models
- [Sketchfab](https://sketchfab.com/features/gltf) - Free GLB models
- [Poly Haven](https://polyhaven.com/) - CC0 assets
- [Quaternius](http://quaternius.com/) - Low poly models

### Recommended Format
- **GLB** (binary glTF) - Best for web
- File size: < 10MB per model
- Optimized textures (1024x1024 max)

### Export from Blender
1. Select object
2. File → Export → glTF 2.0 (.glb/.gltf)
3. Check "Apply Modifiers"
4. Format: glTF Binary (.glb)
5. Export

---

## 🧪 Testing

### Test in Frontend

```bash
cd ../payap-themepark-frontend
npm run dev
```

Open: `http://localhost:3000`

Use the new dynamic 3D viewer component:
```tsx
import { Map3DDynamic } from '@/components/map/map-3d-dynamic'

<Map3DDynamic />
```

---

## 🔧 Troubleshooting

### Models not loading?
1. Check URL is public: Test in browser
2. Verify CORS: Supabase Storage should auto-configure
3. Check console errors in Frontend

### Upload fails?
1. Check file size (< 50MB)
2. Verify file format (.glb, .gltf)
3. Check Supabase permissions

### Database not updating?
1. Verify ride names match (case-insensitive)
2. Check Supabase connection
3. Run SQL manually in Supabase Dashboard

---

## 📚 Next Steps

1. ✅ Generate sample models
2. ✅ Create Supabase bucket
3. ✅ Upload models
4. ✅ Update database
5. ⏳ Test in Frontend
6. ⏳ Replace with real models
7. ⏳ Add more rides
