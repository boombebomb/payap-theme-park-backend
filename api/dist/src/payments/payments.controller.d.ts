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
}
