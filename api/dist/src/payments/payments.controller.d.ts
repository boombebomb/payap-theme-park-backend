import type { RawBodyRequest } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import type { Request } from 'express';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    paymentWebhook(req: RawBodyRequest<Request>, body: any, signature: string): Promise<{
        success: boolean;
        message: string;
    }>;
    verifyPayment(body: any): Promise<{
        success: boolean;
        data: {
            status: string;
            chargeId: string;
            bookingId?: undefined;
            amount?: undefined;
            currency?: undefined;
        } | {
            status: string | null;
            chargeId: string;
            bookingId: string;
            amount?: undefined;
            currency?: undefined;
        } | {
            status: any;
            chargeId: any;
            amount: number;
            currency: any;
            bookingId?: undefined;
        };
    }>;
}
