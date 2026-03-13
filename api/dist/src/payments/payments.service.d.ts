import { PrismaService } from '../prisma/prisma.service';
import { TicketsService } from '../tickets/tickets.service';
export declare class PaymentsService {
    private prisma;
    private ticketsService;
    private omiseClient;
    constructor(prisma: PrismaService, ticketsService: TicketsService);
    generatePromptPay(bookingId: string): Promise<{
        chargeId: any;
        qrImage: any;
    }>;
    processWebhook(payload: any): Promise<{
        success: boolean;
        reason: string;
        ignored?: undefined;
    } | {
        success: boolean;
        reason?: undefined;
        ignored?: undefined;
    } | {
        success: boolean;
        ignored: boolean;
        reason: string;
    }>;
    getPaymentsByBooking(bookingId: string): Promise<{
        id: string;
        status: string | null;
        created_at: Date | null;
        booking_id: string;
        transaction_id: string;
        amount: import("@prisma/client/runtime/library").Decimal;
    }[]>;
}
