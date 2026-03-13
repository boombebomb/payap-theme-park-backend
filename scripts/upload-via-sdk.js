#!/usr/bin/env node

/**
 * Upload 3D Models to Supabase Storage using JavaScript SDK
 */

const fs = require('fs');
const path = require('path');

// Check if @supabase/supabase-js is installed
try {
  require.resolve('@supabase/supabase-js');
} catch (e) {
  console.error('❌ @supabase/supabase-js not found. Installing...');
  const { execSync } = require('child_process');
  execSync('npm install @supabase/supabase-js', { stdio: 'inherit' });
}

const { createClient } = require('@supabase/supabase-js');

// Supabase credentials
const SUPABASE_URL = 'https://hvdtdmgoeefpivhttudq.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2ZHRkbWdvZWVmcGl2aHR0dWRxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNzk3ODcxNywiZXhwIjoyMDUzNTU0NzE3fQ.cxK9xF_yPEo5nwYBzJmOg8MR7OaPPL0rNJmHJBdZqWc';
const BUCKET_NAME = 'ride-3d-models';

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createBucket() {
  console.log('🪣 Creating storage bucket...');

  const { data, error } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 52428800, // 50MB
    allowedMimeTypes: [
      'model/gltf-binary',
      'model/gltf+json',
      'application/octet-stream'
    ]
  });

  if (error) {
    if (error.message.includes('already exists')) {
      console.log('✅ Bucket already exists');
      return true;
    }
    console.error('❌ Error creating bucket:', error.message);
    return false;
  }

  console.log('✅ Bucket created successfully');
  return true;
}

async function uploadFile(localPath, storagePath) {
  console.log(`📤 Uploading: ${storagePath}`);

  const fileBuffer = fs.readFileSync(localPath);

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, fileBuffer, {
      contentType: 'model/gltf-binary',
      upsert: true
    });

  if (error) {
    console.error(`❌ Error uploading ${storagePath}:`, error.message);
    return null;
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(storagePath);

  console.log(`   ✅ ${publicUrl}`);
  return publicUrl;
}

async function main() {
  console.log('🚀 Starting upload process...\n');

  // Step 1: Create bucket
  const bucketCreated = await createBucket();
  if (!bucketCreated) {
    console.error('\n❌ Failed to create bucket. Please create it manually via Dashboard.');
    process.exit(1);
  }

  console.log('');

  // Step 2: Upload files
  const modelsDir = path.join(__dirname, 'sample-3d-models');
  const models = [
    { local: 'roller-coaster/model.glb', storage: 'roller-coaster/model.glb' },
    { local: 'ferris-wheel/model.glb', storage: 'ferris-wheel/model.glb' },
    { local: 'carousel/model.glb', storage: 'carousel/model.glb' },
    { local: 'water-splash/model.glb', storage: 'water-splash/model.glb' }
  ];

  const uploadedUrls = {};

  for (const model of models) {
    const localPath = path.join(modelsDir, model.local);
    if (!fs.existsSync(localPath)) {
      console.log(`⚠️  File not found: ${localPath}`);
      continue;
    }

    const url = await uploadFile(localPath, model.storage);
    if (url) {
      uploadedUrls[model.storage] = url;
    }
  }

  console.log('\n🎉 Upload complete!\n');

  // Display URLs
  console.log('📋 Public URLs:');
  Object.entries(uploadedUrls).forEach(([path, url]) => {
    console.log(`   ${path}: ${url}`);
  });

  console.log('\n📝 Next step: Update database with these URLs');
  console.log('   Run the SQL commands or use the Admin UI at http://localhost:3000/admin/rides-3d');
}

main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
