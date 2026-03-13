import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * PrismaModule - Global module providing Prisma Client
 *
 * This module is marked as @Global() so PrismaService
 * can be injected anywhere in the application without
 * importing this module in every feature module.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
