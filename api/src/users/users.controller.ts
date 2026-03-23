import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles, UserRole } from '../auth/guards/role.guard';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    /**
     * Get user profile (self - via JWT)
     * ต้องอยู่ก่อน :id routes ไม่งั้น NestJS จะ match 'profile' เป็น :id
     */
    @Get('profile')
    @UseGuards(JwtAuthGuard)
    async getProfile(@Request() req: any) {
        const userId = req.user.sub || req.user.id;
        return this.usersService.findUserById(userId);
    }

    /**
     * Update user profile (self - via JWT)
     * ต้องอยู่ก่อน :id routes
     */
    @Put('profile')
    @UseGuards(JwtAuthGuard)
    async updateProfile(@Request() req: any, @Body() data: any) {
        const userId = req.user.sub || req.user.id;
        const { role, status, email, ...allowedData } = data;
        return this.usersService.update(userId, allowedData);
    }

    /**
     * List all users (Admin only)
     */
    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async findAll() {
        return this.usersService.findAll();
    }

    /**
     * Create a new user (Admin only)
     */
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async create(@Body() data: any) {
        return this.usersService.create(data);
    }

    /**
     * Toggle user status (Admin only)
     */
    @Post(':id/toggle-status')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async toggleStatus(@Param('id') id: string) {
        return this.usersService.toggleStatus(id);
    }

    /**
     * Get user by ID (Admin only)
     */
    @Get(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async findOne(@Param('id') id: string) {
        return this.usersService.findUserById(id);
    }

    /**
     * Update user by ID (Admin only)
     */
    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async update(@Param('id') id: string, @Body() data: any) {
        return this.usersService.update(id, data);
    }

    /**
     * Delete user (Admin only)
     */
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async remove(@Param('id') id: string) {
        return this.usersService.remove(id);
    }
}
