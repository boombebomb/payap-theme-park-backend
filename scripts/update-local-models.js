#!/usr/bin/env node

/**
 * Update Rides with LOCAL 3D Model URLs
 *
 * ใช้ไฟล์จาก /public/glb/ แทน Supabase Storage
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const MODEL_MAPPING = {
  'c1000000-0000-0000-0000-000000000001': '/glb/dae_bazaar_steampunk_carnival_game.glb', // Carousel
  'c1000000-0000-0000-0000-000000000002': '/glb/lowpoly building2.glb',                   // Ball House
  'c1000000-0000-0000-0000-000000000003': '/glb/animated_kiddie-coaster.glb',             // Mini Train
  'c1000000-0000-0000-0000-000000000004': '/glb/game_pirate_adventure_map.glb',           // Viking Ship
  'c1000000-0000-0000-0000-000000000005': '/glb/space_adventure.glb',                     // Drop Tower
  'c1000000-0000-0000-0000-000000000006': '/glb/free_isometric_cafe.glb',                 // 4D-3D Cinema
  'c1000000-0000-0000-0000-000000000007': '/glb/animated_kiddie-coaster.glb',             // Roller Coaster
};

async function main() {
  console.log('🚀 Updating rides with LOCAL 3D model URLs...\n');

  for (const [rideId, modelUrl] of Object.entries(MODEL_MAPPING)) {
    try {
      const ride = await prisma.ride.update({
        where: { id: rideId },
        data: { model_3d_url: modelUrl },
        include: {
          zone: {
            select: { name: true }
          }
        }
      });

      console.log(`✅ ${ride.zone.name} → ${ride.name}`);
      console.log(`   📦 ${modelUrl}\n`);
    } catch (error) {
      console.error(`❌ Error updating ride ${rideId}:`, error.message);
    }
  }

  // Verify
  console.log('\n📊 All Rides:\n');
  const allRides = await prisma.ride.findMany({
    include: {
      zone: {
        select: { name: true }
      }
    },
    orderBy: [
      { zone: { name: 'asc' } },
      { name: 'asc' }
    ]
  });

  allRides.forEach(ride => {
    const status = ride.model_3d_url ? '✅' : '❌';
    console.log(`${status} ${ride.zone.name.padEnd(20)} ${ride.name.padEnd(30)} ${ride.model_3d_url || '(no model)'}`);
  });

  console.log('\n🎉 Done!');
}

main()
  .catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
