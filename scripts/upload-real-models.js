#!/usr/bin/env node

/**
 * Upload REAL 3D Models to Supabase Storage
 * Uses existing .glb files from old frontend
 */

const fs = require('fs');
const path = require('path');

// Check dependencies
try {
  require.resolve('@supabase/supabase-js');
} catch (e) {
  console.error('❌ Installing @supabase/supabase-js...');
  const { execSync } = require('child_process');
  execSync('npm install @supabase/supabase-js', { stdio: 'inherit', cwd: __dirname });
}

const { createClient } = require('@supabase/supabase-js');

// Supabase config
const SUPABASE_URL = 'https://hvdtdmgoeefpivhttudq.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2ZHRkbWdvZWVmcGl2aHR0dWRxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNzk3ODcxNywiZXhwIjoyMDUzNTU0NzE3fQ.cxK9xF_yPEo5nwYBzJmOg8MR7OaPPL0rNJmHJBdZqWc';
const BUCKET_NAME = 'ride-3d-models';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Source directory
const SOURCE_DIR = '/home/boomer/payap_park-frontend/public/glb';

// Model mapping (filename → storage path and ride category)
const MODELS = [
  {
    file: 'animated_kiddie-coaster.glb',
    path: 'rides/kiddie-coaster.glb',
    category: 'roller-coaster',
    size: 1.7
  },
  {
    file: 'ferris_wheel.glb',
    path: 'rides/ferris-wheel.glb',
    category: 'ferris-wheel',
    size: 6.8
  },
  {
    file: 'dae_bazaar_steampunk_carnival_game.glb',
    path: 'attractions/carnival-game.glb',
    category: 'carnival',
    size: 4.9
  },
  {
    file: 'free_isometric_cafe.glb',
    path: 'buildings/cafe.glb',
    category: 'cafe',
    size: 3.6
  },
  {
    file: 'game_pirate_adventure_map.glb',
    path: 'attractions/pirate-adventure.glb',
    category: 'pirate',
    size: 7.5
  },
  {
    file: 'lowpoly building2.glb',
    path: 'buildings/building2.glb',
    category: 'building',
    size: 5.3
  },
  {
    file: 'space_adventure.glb',
    path: 'rides/space-adventure.glb',
    category: 'space',
    size: 5.7
  }
];

async function createBucket() {
  console.log('🪣 Checking/Creating storage bucket...');

  const { data, error } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 52428800, // 50MB
    allowedMimeTypes: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']
  });

  if (error && !error.message.includes('already exists')) {
    console.error('❌ Error:', error.message);
    return false;
  }

  console.log('✅ Bucket ready\n');
  return true;
}

async function uploadModel(model) {
  const sourcePath = path.join(SOURCE_DIR, model.file);

  // Check if file exists
  if (!fs.existsSync(sourcePath)) {
    console.log(`⚠️  File not found: ${model.file}`);
    return null;
  }

  // Check file size (50MB limit)
  const stats = fs.statSync(sourcePath);
  const sizeInMB = stats.size / (1024 * 1024);

  if (sizeInMB > 50) {
    console.log(`❌ File too large: ${model.file} (${sizeInMB.toFixed(1)}MB > 50MB limit)`);
    return null;
  }

  console.log(`📤 Uploading: ${model.file} (${sizeInMB.toFixed(1)}MB)`);

  const fileBuffer = fs.readFileSync(sourcePath);

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(model.path, fileBuffer, {
      contentType: 'model/gltf-binary',
      upsert: true
    });

  if (error) {
    console.error(`   ❌ Error: ${error.message}`);
    return null;
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(model.path);

  console.log(`   ✅ ${model.category}: ${publicUrl}\n`);

  return {
    ...model,
    url: publicUrl
  };
}

async function main() {
  console.log('🚀 Uploading REAL 3D Models to Supabase\n');
  console.log(`📁 Source: ${SOURCE_DIR}\n`);

  // Create bucket
  const bucketOk = await createBucket();
  if (!bucketOk) {
    process.exit(1);
  }

  // Upload models
  const uploadedModels = [];

  for (const model of MODELS) {
    const result = await uploadModel(model);
    if (result) {
      uploadedModels.push(result);
    }
  }

  console.log('\n🎉 Upload Complete!\n');
  console.log('📋 Uploaded Models:');
  console.log('═'.repeat(80));

  uploadedModels.forEach(m => {
    console.log(`${m.category.padEnd(20)} → ${m.url}`);
  });

  console.log('═'.repeat(80));

  // Generate SQL
  console.log('\n📝 SQL to update database:\n');
  console.log('-- Run this in Supabase SQL Editor:\n');

  uploadedModels.forEach(m => {
    let condition = '';
    switch (m.category) {
      case 'roller-coaster':
      case 'kiddie-coaster':
        condition = "name ILIKE '%coaster%'";
        break;
      case 'ferris-wheel':
        condition = "name ILIKE '%ferris%' OR name ILIKE '%wheel%'";
        break;
      case 'carousel':
        condition = "name ILIKE '%carousel%' OR name ILIKE '%merry%'";
        break;
      case 'space':
        condition = "name ILIKE '%space%' OR name ILIKE '%rocket%'";
        break;
      case 'pirate':
        condition = "name ILIKE '%pirate%'";
        break;
      default:
        condition = `name = 'TODO: Add ride name for ${m.category}'`;
    }

    console.log(`UPDATE rides SET model_3d_url = '${m.url}' WHERE ${condition};`);
  });

  console.log('\nSELECT id, name, model_3d_url FROM rides WHERE model_3d_url IS NOT NULL;\n');
}

main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
