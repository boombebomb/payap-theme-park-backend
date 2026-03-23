import { Controller, Post, Get, Body, Headers, BadRequestException, Req, Query } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import * as crypto from 'crypto';
import type { Request } from 'express';

@Controller('payments')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post('webhook')
    async paymentWebhook(
        @Req() req: RawBodyRequest<Request>,
        @Body() body: any,
        @Headers('x-omise-signature') signature: string,
    ) {
        if (body.key && body.data) {
            // Processing actual Omise webhook

            // 1. Verify Signature if OMISE_WEBHOOK_SECRET is set
            const webhookSecret = process.env.OMISE_WEBHOOK_SECRET;
            if (webhookSecret && signature) {
                const rawBody = req.rawBody?.toString() || JSON.stringify(body);
                const expectedSignature = crypto
                    .createHmac('sha256', webhookSecret)
                    .update(rawBody)
                    .digest('hex');

                if (signature !== expectedSignature) {
                    throw new BadRequestException('Invalid webhook signature');
                }
            } else if (webhookSecret && !signature) {
                throw new BadRequestException('Missing webhook signature');
            }

            await this.paymentsService.processWebhook(body);
        } else if (body.bookingId && body.amount && body.transactionId) {
            // Processing mock webhook request from frontend testing
            await this.paymentsService.processWebhook({
                key: 'charge.complete',
                data: {
                    status: 'successful',
                    id: body.transactionId,
                    amount: body.amount * 100, // converting thb back to satang
                    metadata: { booking_id: body.bookingId }
                }
            });
        } else {
            throw new BadRequestException('Invalid webhook payload format');
        }

        return { success: true, message: 'Payment confirmed and ticket generated' };
    }

    // POST /payments/verify — ตรวจสอบสถานะ charge จาก Omise
    @Post('verify')
    async verifyPayment(@Body() body: any) {
        if (!body.chargeId) {
            throw new BadRequestException('Missing chargeId');
        }
        const result = await this.paymentsService.verifyCharge(body.chargeId);
        return { success: true, data: result };
    }
}
