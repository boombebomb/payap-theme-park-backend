import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles, UserRole } from '../auth/guards/role.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard/stats')
  getStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('bookings/recent')
  getRecentBookings(@Query('limit') limit: number) {
    return this.adminService.getRecentBookings(limit || 5);
  }

  @Get('bookings')
  getAllBookings() {
    return this.adminService.getAllBookings();
  }
}
