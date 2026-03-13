import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService - Global Prisma Client for NestJS
 *
 * This service provides a singleton Prisma Client instance
 * that connects to PostgreSQL on module initialization
 * and disconnects on module destruction.
 *
 * Usage: Inject this service into any NestJS service that needs database access
 *
 * @example
 * constructor(private prisma: PrismaService) {}
 *
 * async findUser(id: string) {
 *   return this.prisma.user.findUnique({ where: { id } });
 * }
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'], // Enable query logging in development
    });
  }

  /**
   * Connect to the database when the module initializes
   */
  async onModuleInit() {
    await this.$connect();
    console.log('✅ Prisma Client connected to PostgreSQL');
  }

  /**
   * Disconnect from the database when the module is destroyed
   */
  async onModuleDestroy() {
    await this.$disconnect();
    console.log('🔌 Prisma Client disconnected from PostgreSQL');
  }

  /**
   * Clean database (useful for testing)
   * WARNING: This deletes all data!
   */
  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clean database in production!');
    }

    const tables = await this.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname='public'`;

    for (const { tablename } of tables) {
      if (tablename !== '_prisma_migrations') {
        try {
          await this.$executeRawUnsafe(
            `TRUNCATE TABLE "public"."${tablename}" CASCADE;`,
          );
        } catch (error) {
          console.log(`Could not truncate ${tablename}`, error);
        }
      }
    }
  }
}
