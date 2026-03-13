import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { ZonesService } from './zones.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/role.guard';
import { UserRole } from '../auth/guards/role.guard';

@Controller('zones')
export class ZonesController {
    constructor(private readonly zonesService: ZonesService) { }

    @Get()
    findAll() {
        return this.zonesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.zonesService.findOne(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    create(@Body() data: any) {
        return this.zonesService.create(data);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    update(@Param('id') id: string, @Body() data: any) {
        return this.zonesService.update(id, data);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    remove(@Param('id') id: string) {
        return this.zonesService.remove(id);
    }

    @Post(':id/toggle-status')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    toggleStatus(@Param('id') id: string) {
        return this.zonesService.toggleStatus(id);
    }
}

