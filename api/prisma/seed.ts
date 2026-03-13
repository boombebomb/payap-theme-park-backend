import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data (for development only!)
  if (process.env.NODE_ENV !== 'production') {
    await prisma.ticketScan.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.rideReservation.deleteMany();
    await prisma.bookingItem.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.otpRecord.deleteMany();
    await prisma.rideRound.deleteMany();
    await prisma.ride.deleteMany();
    await prisma.zone.deleteMany();
    await prisma.ticketType.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();
    console.log('✅ Cleared existing data');
  }

  // Create Zones
  const adventureZone = await prisma.zone.create({
    data: {
      id: 'a0000000-0000-0000-0000-000000000001',
      name: 'Adventure Zone',
      description: 'โซนผจญภัย สำหรับผู้กล้าที่ชอบความตื่นเต้น',
      status: 'open',
    },
  });

  const kidsZone1 = await prisma.zone.create({
    data: {
      id: 'a0000000-0000-0000-0000-000000000002',
      name: 'Kids Zone 1',
      description: 'โซนเด็กเล็ก เหมาะสำหรับเด็กอายุ 3-8 ปี',
      status: 'open',
    },
  });

  const kidsZone2 = await prisma.zone.create({
    data: {
      id: 'a0000000-0000-0000-0000-000000000003',
      name: 'Kids Zone 2',
      description: 'โซนเด็ก เครื่องเล่นสนุกสำหรับน้อง ๆ',
      status: 'open',
    },
  });

  const rollerCoasterZone = await prisma.zone.create({
    data: {
      id: 'a0000000-0000-0000-0000-000000000004',
      name: 'Roller Coaster Zone',
      description: 'โซนรถไฟเหาะ ความเร็วและความตื่นเต้นสุดขีด',
      status: 'open',
    },
  });

  const zone4D = await prisma.zone.create({
    data: {
      id: 'a0000000-0000-0000-0000-000000000005',
      name: '4D-3D Zone',
      description: 'โซนภาพยนตร์ 4D-3D ประสบการณ์แบบเสมือนจริง',
      status: 'open',
    },
  });

  console.log('✅ Created 5 zones');

  // Create Rides
  const carousel = await prisma.ride.create({
    data: {
      zone_id: kidsZone1.id,
      name: 'Carousel (ม้าหมุน)',
      description: 'ม้าหมุนคลาสสิก เหมาะสำหรับเด็กเล็ก',
      extra_price: 0,
      capacity_per_round: 0, // Unlimited
      status: 'active',
    },
  });

  const ballHouse = await prisma.ride.create({
    data: {
      zone_id: kidsZone1.id,
      name: 'Ball House (บ้านบอล)',
      description: 'บ้านบอลขนาดใหญ่ ปลอดภัย สนุกสนาน',
      extra_price: 0,
      capacity_per_round: 0,
      status: 'active',
    },
  });

  const miniTrain = await prisma.ride.create({
    data: {
      zone_id: kidsZone2.id,
      name: 'Mini Train (รถไฟรางจิ๋ว)',
      description: 'รถไฟน้อยวิ่งรอบสวน',
      extra_price: 0,
      capacity_per_round: 0,
      status: 'active',
    },
  });

  const vikingShip = await prisma.ride.create({
    data: {
      zone_id: adventureZone.id,
      name: 'Viking Ship (เรือไวกิ้ง)',
      description: 'เรือไวกิ้งแกว่งสูง รู้สึกเหมือนกำลังล่องทะเล',
      extra_price: 0,
      capacity_per_round: 0,
      status: 'active',
    },
  });

  const dropTower = await prisma.ride.create({
    data: {
      zone_id: adventureZone.id,
      name: 'Drop Tower (หอคอยทิ้งดิ่ง)',
      description: 'หอคอยทิ้งดิ่งจากความสูง ทดสอบความกล้า',
      extra_price: 0,
      capacity_per_round: 0,
      status: 'active',
    },
  });

  const cinema4D = await prisma.ride.create({
    data: {
      zone_id: zone4D.id,
      name: '4D-3D Cinema (โรงภาพยนตร์ 4D-3D)',
      description: 'โรงภาพยนตร์ 4 มิติ พร้อมเก้าอี้เคลื่อนไหว',
      extra_price: 0,
      capacity_per_round: 0,
      status: 'active',
    },
  });

  // *** Roller Coaster - REQUIRES RESERVATION ***
  const rollerCoaster = await prisma.ride.create({
    data: {
      zone_id: rollerCoasterZone.id,
      name: 'Roller Coaster (รถไฟเหาะตีลังกา)',
      description: 'รถไฟเหาะความเร็วสูง ต้องจองรอบเวลาล่วงหน้า',
      extra_price: 300, // Extra 300 THB
      capacity_per_round: 20, // Max 20 seats per round
      status: 'active',
    },
  });

  console.log('✅ Created 7 rides');

  // Create Ride Rounds for Roller Coaster (next 7 days, every 30 minutes from 9:00-17:00)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let day = 0; day < 7; day++) {
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + day);

    for (let hour = 9; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const startTime = new Date(currentDate);
        startTime.setHours(hour, minute, 0, 0);

        const endTime = new Date(startTime);
        endTime.setMinutes(startTime.getMinutes() + 30);

        await prisma.rideRound.create({
          data: {
            ride_id: rollerCoaster.id,
            start_time: startTime,
            end_time: endTime,
            reserved_seats: 0,
            status: 'scheduled',
          },
        });
      }
    }
  }

  console.log('✅ Created ride rounds for Roller Coaster (7 days, 9AM-5PM)');

  // Create Ticket Types
  const ticketTypes = await prisma.ticketType.createMany({
    data: [
      {
        id: 'a1000000-0000-0000-0000-000000000001',
        name: 'General (Adult)',
        price: 800,
        min_age: 12,
        max_age: 59,
      },
      {
        id: 'a1000000-0000-0000-0000-000000000002',
        name: 'Child',
        price: 400,
        min_age: 3,
        max_age: 11,
      },
      {
        id: 'a1000000-0000-0000-0000-000000000003',
        name: 'Senior',
        price: 400,
        min_age: 60,
        max_age: null,
      },
      {
        id: 'a1000000-0000-0000-0000-000000000004',
        name: 'Infant',
        price: 0,
        min_age: 0,
        max_age: 2,
      },
    ],
  });

  console.log('✅ Created 4 ticket types');

  // Create Test Users
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@payappark.com',
      encrypted_password: hashedPassword,
      role: 'admin',
      profile: {
        create: {
          first_name: 'Admin',
          last_name: 'PayapPark',
          phone_number: '0812345678',
          address: 'Payap Park Headquarters',
        },
      },
    },
  });

  // Staff User
  const staffUser = await prisma.user.create({
    data: {
      email: 'staff@payappark.com',
      encrypted_password: hashedPassword,
      role: 'staff',
      profile: {
        create: {
          first_name: 'Staff',
          last_name: 'Member',
          phone_number: '0823456789',
        },
      },
    },
  });

  // Member Users
  const member1 = await prisma.user.create({
    data: {
      email: 'somchai@example.com',
      encrypted_password: hashedPassword,
      role: 'member',
      profile: {
        create: {
          first_name: 'Somchai',
          last_name: 'Jaidee',
          citizen_id: '1234567890123',
          phone_number: '0891234567',
          address: '123 ถนนพหลโยธิน กรุงเทพฯ 10400',
          line_id: 'somchai_line',
        },
      },
    },
  });

  const member2 = await prisma.user.create({
    data: {
      email: 'suda@example.com',
      encrypted_password: hashedPassword,
      role: 'member',
      profile: {
        create: {
          first_name: 'Suda',
          last_name: 'Rakdee',
          phone_number: '0898765432',
          address: '456 ถนนสุขุมวิท กรุงเทพฯ 10110',
        },
      },
    },
  });

  console.log('✅ Created 4 test users (admin, staff, 2 members)');

  console.log('');
  console.log('🎉 Seeding completed successfully!');
  console.log('');
  console.log('📝 Test Credentials:');
  console.log('Admin:  admin@payappark.com / password123');
  console.log('Staff:  staff@payappark.com / password123');
  console.log('Member: somchai@example.com / password123');
  console.log('Member: suda@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
