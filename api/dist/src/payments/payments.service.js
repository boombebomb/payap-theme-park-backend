"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const tickets_service_1 = require("../tickets/tickets.service");
let PaymentsService = class PaymentsService {
    prisma;
    ticketsService;
    omiseClient;
    constructor(prisma, ticketsService) {
        this.prisma = prisma;
        this.ticketsService = ticketsService;
        if (process.env.OMISE_SECRET_KEY) {
            const omiseLib = require('omise');
            this.omiseClient = omiseLib({
                publicKey: process.env.OMISE_PUBLIC_KEY || 'pkey_test_default',
                secretKey: process.env.OMISE_SECRET_KEY,
            });
        }
    }
    async generatePromptPay(bookingId) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
        });
        if (!booking) {
            throw new common_1.BadRequestException('Booking not found');
        }
        if (booking.status !== 'pending_payment') {
            throw new common_1.BadRequestException('Booking is already paid or cancelled');
        }
        const amountSatang = Math.round(Number(booking.total_amount) * 100);
        if (!this.omiseClient) {
            console.warn('[PaymentsService] OMISE_SECRET_KEY is missing. Returning MOCK QR Code.');
            return {
                chargeId: 'chrg_mock_' + Math.floor(Math.random() * 1000000),
                qrImage: 'https://api.omise.co/mock/qr.png',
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
                return_uri: 'http://localhost:3000/booking/success',
            });
            return {
                chargeId: charge.id,
                qrImage: charge.source.scannable_code.image.download_uri,
            };
        }
        catch (error) {
            console.error('[PaymentsService] Omise generate error:', error);
            throw new common_1.BadRequestException('Failed to generate payment QR from Omise');
        }
    }
    async processWebhook(payload) {
        if (payload.key === 'charge.complete' && payload.data?.status === 'successful') {
            const charge = payload.data;
            const bookingId = charge.metadata?.booking_id;
            const amount = charge.amount / 100;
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
            await this.ticketsService.generateTicket(bookingId);
            console.log(`[PaymentsService] Payment webhook confirmed for ${bookingId}. QR ticket generated.`);
            return { success: true };
        }
        return { success: true, ignored: true, reason: 'unhandled_event_type' };
    }
    async getPaymentsByBooking(bookingId) {
        return this.prisma.payment.findMany({
            where: { booking_id: bookingId },
            orderBy: { created_at: 'desc' },
        });
    }
    async verifyCharge(chargeId) {
        if (!this.omiseClient) {
            const payment = await this.prisma.payment.findFirst({
                where: { transaction_id: chargeId },
                include: { booking: true },
            });
            if (!payment)
                return { status: 'not_found', chargeId };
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
        }
        catch (error) {
            console.error('[PaymentsService] Omise verifyCharge error:', error);
            return { status: 'error', chargeId };
        }
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        tickets_service_1.TicketsService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map