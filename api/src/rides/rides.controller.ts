import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Query } from '@nestjs/common';
import { RidesService } from './rides.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/role.guard';
import { UserRole } from '../auth/guards/role.guard';

@Controller('rides')
export class RidesController {
    constructor(private readonly ridesService: RidesService) { }

    @Get()
    findAll() {
        return this.ridesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ridesService.findOne(id);
    }

    @Get(':id/rounds')
    getRounds(@Param('id') id: string, @Query('date') date?: string) {
        return this.ridesService.getRounds(id, date);
    }

    @Post(':id/rounds')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    addRound(@Param('id') id: string, @Body() data: any) {
        return this.ridesService.addRound(id, data);
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    create(@Body() data: any) {
        return this.ridesService.create(data);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    update(@Param('id') id: string, @Body() data: any) {
        return this.ridesService.update(id, data);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    remove(@Param('id') id: string) {
        return this.ridesService.remove(id);
    }
}
