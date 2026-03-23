import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TicketsService } from '../tickets/tickets.service';

@Injectable()
export class PaymentsService {
    private omiseClient: any;

    constructor(
        private prisma: PrismaService,
        private ticketsService: TicketsService,
    ) { 
        if (process.env.OMISE_SECRET_KEY) {
            const omiseLib = require('omise') as any;
            this.omiseClient = omiseLib({
                publicKey: process.env.OMISE_PUBLIC_KEY || 'pkey_test_default',
                secretKey: process.env.OMISE_SECRET_KEY,
            });
        }
    }

    /**
     * Generate PromptPay QR Code via Omise
     */
    async generatePromptPay(bookingId: string) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
        });

        if (!booking) {
            throw new BadRequestException('Booking not found');
        }

        if (booking.status !== 'pending_payment') {
            throw new BadRequestException('Booking is already paid or cancelled');
        }

        const amountSatang = Math.round(Number(booking.total_amount) * 100);

        if (!this.omiseClient) {
            console.warn('[PaymentsService] OMISE_SECRET_KEY is missing. Returning MOCK QR Code.');
            return {
                chargeId: 'chrg_mock_' + Math.floor(Math.random() * 1000000),
                qrImage: 'https://api.omise.co/mock/qr.png', // Temporary mock image
            };
        }

        try {
            const source = await this.omiseClient.sources.create({
                type: 'promptpay',
                amount: amountSatang,
                currency: 'thb',
            });

            const charge = await this.omiseClient.charges.create({
                amount: amountSatang,
                currency: 'thb',
                source: source.id,
                metadata: { booking_id: bookingId },
                return_uri: 'http://localhost:3000/booking/success', // Redirect URL after payment
            });

            return {
                chargeId: charge.id,
                qrImage: charge.source.scannable_code.image.download_uri,
            };
        } catch (error) {
            console.error('[PaymentsService] Omise generate error:', error);
            throw new BadRequestException('Failed to generate payment QR from Omise');
        }
    }

    /**
     * Process payment webhook from Omise
     * Updates booking status and generates QR ticket
     */
    async processWebhook(payload: any) {
        // Omise event key for successful charge
        if (payload.key === 'charge.complete' && payload.data?.status === 'successful') {
            const charge = payload.data;
            const bookingId = charge.metadata?.booking_id;
            const amount = charge.amount / 100; // Convert satang back to THB
            const transactionId = charge.id;

            if (!bookingId) {
                console.error('[PaymentsService] Webhook received but no booking_id in metadata');
                return { success: false, reason: 'missing_booking_id' };
            }

            const booking = await this.prisma.booking.findUnique({
                where: { id: bookingId },
            });

            if (!booking || booking.status !== 'pending_payment') {
                return { success: false, reason: 'invalid_booking_status' };
            }

            // Use transaction to ensure atomicity
            await this.prisma.$transaction(async (tx) => {
                await tx.payment.create({
                    data: {
                        booking_id: bookingId,
                        transaction_id: transactionId,
                        amount: amount,
                        status: 'success',
                    },
                });

                await tx.booking.update({
                    where: { id: bookingId },
                    data: {
                        status: 'paid',
                        payment_method: 'promptpay',
                    },
                });
            });

            // Generate Park Entry QR ticket via TicketsService
            await this.ticketsService.generateTicket(bookingId);
            console.log(`[PaymentsService] Payment webhook confirmed for ${bookingId}. QR ticket generated.`);
            
            return { success: true };
        }

        return { success: true, ignored: true, reason: 'unhandled_event_type' };
    }

    /**
     * Get payment history for a booking
     */
    async getPaymentsByBooking(bookingId: string) {
        return this.prisma.payment.findMany({
            where: { booking_id: bookingId },
            orderBy: { created_at: 'desc' },
        });
    }

    /**
     * Verify charge status from Omise (ตรวจสอบสถานะการชำระเงิน)
     */
    async verifyCharge(chargeId: string) {
        if (!this.omiseClient) {
            // Fallback: ค้นหาจาก DB โดยตรง
            const payment = await this.prisma.payment.findFirst({
                where: { transaction_id: chargeId },
                include: { booking: true },
            });
            if (!payment) return { status: 'not_found', chargeId };
            return { status: payment.status, chargeId, bookingId: payment.booking_id };
        }
        try {
            const charge = await this.omiseClient.charges.retrieve(chargeId);
            return {
                status: charge.status,
                chargeId: charge.id,
                amount: charge.amount / 100,
                currency: charge.currency,
            };
        } catch (error) {
            console.error('[PaymentsService] Omise verifyCharge error:', error);
            return { status: 'error', chargeId };
        }
    }
}
