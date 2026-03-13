#!/usr/bin/env node

/**
 * Generate Simple GLB 3D Models for Testing
 *
 * This script creates basic geometric shapes and exports them as GLB files
 * Requires: three, three-stdlib
 */

const fs = require('fs');
const path = require('path');

// Check if three.js is installed
try {
  require.resolve('three');
} catch (e) {
  console.error('❌ three.js not found. Installing dependencies...');
  const { execSync } = require('child_process');
  execSync('npm install three three-stdlib', { stdio: 'inherit' });
}

const THREE = require('three');
const { GLTFExporter } = require('three-stdlib');

// Output directory
const OUTPUT_DIR = path.join(__dirname, 'sample-3d-models');

// Create output directories
function createDirectories() {
  ['roller-coaster', 'ferris-wheel', 'carousel', 'water-splash'].forEach(dir => {
    const dirPath = path.join(OUTPUT_DIR, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
}

// Generate Roller Coaster Model (Red Cube with Tracks)
function generateRollerCoaster() {
  const scene = new THREE.Scene();

  // Main structure (red box)
  const geometry = new THREE.BoxGeometry(2, 2, 2);
  const material = new THREE.MeshStandardMaterial({ color: 0xef4444 });
  const cube = new THREE.Mesh(geometry, material);
  cube.position.y = 1;
  scene.add(cube);

  // Track (torus)
  const trackGeometry = new THREE.TorusGeometry(3, 0.2, 8, 32, Math.PI);
  const trackMaterial = new THREE.MeshStandardMaterial({ color: 0x3b82f6 });
  const track = new THREE.Mesh(trackGeometry, trackMaterial);
  track.position.y = 3;
  scene.add(track);

  return scene;
}

// Generate Ferris Wheel Model (Orange Circle)
function generateFerrisWheel() {
  const scene = new THREE.Scene();

  // Wheel
  const wheelGeometry = new THREE.TorusGeometry(2, 0.1, 8, 32);
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0xf97316 });
  const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
  wheel.position.y = 3;
  scene.add(wheel);

  // Center hub
  const hubGeometry = new THREE.SphereGeometry(0.3, 16, 16);
  const hubMaterial = new THREE.MeshStandardMaterial({ color: 0xfbbf24 });
  const hub = new THREE.Mesh(hubGeometry, hubMaterial);
  hub.position.y = 3;
  scene.add(hub);

  // Support pole
  const poleGeometry = new THREE.CylinderGeometry(0.2, 0.2, 3, 8);
  const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x6b7280 });
  const pole = new THREE.Mesh(poleGeometry, poleMaterial);
  pole.position.y = 1.5;
  scene.add(pole);

  return scene;
}

// Generate Carousel Model (Pink Cylinder)
function generateCarousel() {
  const scene = new THREE.Scene();

  // Platform
  const platformGeometry = new THREE.CylinderGeometry(2, 2, 0.3, 16);
  const platformMaterial = new THREE.MeshStandardMaterial({ color: 0xec4899 });
  const platform = new THREE.Mesh(platformGeometry, platformMaterial);
  platform.position.y = 1.5;
  scene.add(platform);

  // Roof
  const roofGeometry = new THREE.ConeGeometry(2.5, 1.5, 16);
  const roofMaterial = new THREE.MeshStandardMaterial({ color: 0xf472b6 });
  const roof = new THREE.Mesh(roofGeometry, roofMaterial);
  roof.position.y = 2.5;
  scene.add(roof);

  return scene;
}

// Generate Water Splash Model (Blue Pool)
function generateWaterSplash() {
  const scene = new THREE.Scene();

  // Pool
  const poolGeometry = new THREE.CylinderGeometry(3, 3, 0.2, 32);
  const poolMaterial = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.7
  });
  const pool = new THREE.Mesh(poolGeometry, poolMaterial);
  pool.position.y = 0.1;
  scene.add(pool);

  // Slide
  const slideGeometry = new THREE.BoxGeometry(4, 0.3, 1.5);
  const slideMaterial = new THREE.MeshStandardMaterial({ color: 0x0ea5e9 });
  const slide = new THREE.Mesh(slideGeometry, slideMaterial);
  slide.position.set(2, 1.5, 0);
  slide.rotation.z = Math.PI / 6;
  scene.add(slide);

  return scene;
}

// Export scene to GLB
function exportToGLB(scene, filename) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();

    exporter.parse(
      scene,
      (result) => {
        const output = Buffer.from(result);
        fs.writeFileSync(filename, output);
        console.log(`✅ Created: ${filename}`);
        resolve();
      },
      (error) => {
        console.error(`❌ Error exporting ${filename}:`, error);
        reject(error);
      },
      { binary: true } // Export as GLB (binary)
    );
  });
}

// Main function
async function main() {
  console.log('🎨 Generating 3D Models...\n');

  createDirectories();

  try {
    // Generate models
    const rollerCoaster = generateRollerCoaster();
    const ferrisWheel = generateFerrisWheel();
    const carousel = generateCarousel();
    const waterSplash = generateWaterSplash();

    // Export to GLB
    await exportToGLB(
      rollerCoaster,
      path.join(OUTPUT_DIR, 'roller-coaster', 'model.glb')
    );
    await exportToGLB(
      ferrisWheel,
      path.join(OUTPUT_DIR, 'ferris-wheel', 'model.glb')
    );
    await exportToGLB(
      carousel,
      path.join(OUTPUT_DIR, 'carousel', 'model.glb')
    );
    await exportToGLB(
      waterSplash,
      path.join(OUTPUT_DIR, 'water-splash', 'model.glb')
    );

    console.log('\n🎉 All models generated successfully!');
    console.log(`\n📁 Models saved to: ${OUTPUT_DIR}`);
    console.log('\nNext steps:');
    console.log('1. Run ./upload-sample-3d-models.sh to upload to Supabase');
    console.log('2. Or manually upload via Supabase Dashboard');

  } catch (error) {
    console.error('❌ Error generating models:', error);
    process.exit(1);
  }
}

// Run
main();
