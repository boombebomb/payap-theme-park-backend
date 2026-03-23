import { Controller, Post, Body, Req, UseGuards, BadRequestException, Get, Param } from '@nestjs/common';
import { BookingService } from './booking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { PaymentsService } from '../payments/payments.service';

@Controller('booking')
export class BookingController {
    constructor(
        private bookingService: BookingService,
        private paymentsService: PaymentsService,
    ) { }

    @Post('calculate')
    async calculatePrice(@Body() body: any) {
        if (!body.items || body.items.length === 0) {
            throw new BadRequestException('Items array required');
        }
        const result = await this.bookingService.calculatePrice(body.items, body.rideRoundId, body.cartItems);
        return { success: true, data: result };
    }

    @UseGuards(OptionalJwtAuthGuard)
    @Post('')
    async createBooking(@Body() body: any, @Req() req: any) {
        let userId = req.user?.id;

        if (!userId && body.guestInfo) {
            userId = await this.bookingService.getOrCreateGuestUser(body.guestInfo.email, body.guestInfo.name);
        }

        if (!userId) {
            throw new BadRequestException('User ID or Guest Info is required');
        }

        if (!body.visitDate || !body.items || body.items.length === 0) {
            throw new BadRequestException('Missing required parameters');
        }

        const result = await this.bookingService.createBooking(
            userId,
            body.items,
            new Date(body.visitDate),
            body.rideRoundId,
            body.cartItems,
        );

        // Generate PromptPay QR Code via Omise
        const paymentData = await this.paymentsService.generatePromptPay(result.id);

        return {
            success: true,
            message: 'Booking created',
            data: {
                ...result,
                chargeId: paymentData.chargeId,
                qrPromptPay: paymentData.qrImage,
                expiresIn: '15m',
            },
        };
    }

    @UseGuards(JwtAuthGuard)
    @Get('history')
    async getHistory(@Req() req: any) {
        const userId = req.user.id;
        const bookings = await this.bookingService.getBookingHistory(userId);
        return { success: true, data: bookings };
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    async getDetail(@Param('id') id: string, @Req() req: any) {
        const booking = await this.bookingService.getBookingById(id);
        return { success: true, data: booking };
    }
}
