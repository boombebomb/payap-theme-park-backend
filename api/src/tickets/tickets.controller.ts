import { Controller, Post, Body, Req, UseGuards, BadRequestException } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tickets')
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) { }

    @Post('generate-ticket')
    async generateTicket(@Body() body: any) {
        if (!body.bookingId) throw new BadRequestException('Missing bookingId');
        const result = await this.ticketsService.generateTicket(body.bookingId);
        return { success: true, message: 'Ticket generated', data: result };
    }

    @UseGuards(JwtAuthGuard)
    @Post('verify')
    async verifyTicket(@Body() body: any, @Req() req: any) {
        const staffId = req.user.id;
        if (!body.qrToken) throw new BadRequestException('Missing qrToken');

        const result = await this.ticketsService.verifyTicket(body.qrToken, staffId);
        return { success: true, data: result };
    }
}
