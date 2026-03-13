import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ZonesModule } from './zones/zones.module';
import { RidesModule } from './rides/rides.module';
import { TicketsModule } from './tickets/tickets.module';
import { PaymentsModule } from './payments/payments.module';
import { BookingModule } from './booking/booking.module';
import { AdminModule } from './admin/admin.module';

/**
 * AppModule - Root module of PayapPark Backend
 *
 * Architecture: NestJS Modular Monolith with Prisma ORM
 * Database: PostgreSQL via Supabase (single public schema)
 *
 * Modules:
 * - PrismaModule (Global): Database access via Prisma Client
 * - AuthModule: Authentication, OTP, JWT
 * - ZonesModule: Park zones management
 * - RidesModule: Rides, ride rounds, availability
 * - TicketsModule: Ticket types, QR verification
 * - BookingModule: Booking workflow, seat reservation
 * - PaymentsModule: Payment processing, webhooks
 */
@Module({
  imports: [
    // Global Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Global Prisma Client
    PrismaModule,

    // Feature Modules
    AuthModule,
    ZonesModule,
    RidesModule,
    TicketsModule,
    PaymentsModule,
    BookingModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
