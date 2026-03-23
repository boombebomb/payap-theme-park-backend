import { Controller, Post, Get, Body, Req, UseGuards, BadRequestException } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('tickets')
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) { }

    @Post('generate-ticket')
    async generateTicket(@Body() body: any) {
        if (!body.bookingId) throw new BadRequestException('Missing bookingId');
        const result = await this.ticketsService.generateTicket(body.bookingId);
        return { success: true, message: 'Ticket generated', data: result };
    }

    // POST /tickets/verify (original)
    @UseGuards(JwtAuthGuard)
    @Post('verify')
    async verifyTicket(@Body() body: any, @Req() req: any) {
        const staffId = req.user.id;
        const qrToken = body.qrToken || body.qrCode;
        if (!qrToken) throw new BadRequestException('Missing qrToken or qrCode');
        const result = await this.ticketsService.verifyTicket(qrToken, staffId);
        return { success: true, data: result };
    }

    // POST /tickets/validate (alias ให้ตรง frontend)
    @UseGuards(JwtAuthGuard)
    @Post('validate')
    async validateTicket(@Body() body: any, @Req() req: any) {
        const staffId = req.user.id;
        const qrToken = body.qrToken || body.qrCode;
        if (!qrToken) throw new BadRequestException('Missing qrToken or qrCode');
        const result = await this.ticketsService.verifyTicket(qrToken, staffId);
        return { success: true, data: result };
    }

    // GET /tickets/types — ดึงประเภทตั๋ว
    @Get('types')
    async getTicketTypes() {
        const types = await this.ticketsService.getTicketTypes();
        return { success: true, data: types };
    }

    // GET /tickets/my-tickets — ดึงตั๋วของฉัน
    @UseGuards(JwtAuthGuard)
    @Get('my-tickets')
    async getMyTickets(@Req() req: any) {
        const userId = req.user.id;
        const tickets = await this.ticketsService.getMyTickets(userId);
        return { success: true, data: tickets };
    }
}
