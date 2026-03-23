import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class TicketsService {
    private prisma;
    private jwtService;
    private transporter;
    constructor(prisma: PrismaService, jwtService: JwtService);
    generateTicket(bookingId: string): Promise<{
        qrCodeToken: string;
    }>;
    verifyTicket(qrToken: string, staffId: string): Promise<{
        valid: boolean;
        reason: string;
        bookingNo?: undefined;
        guestName?: undefined;
        zoneAccess?: undefined;
    } | {
        valid: boolean;
        bookingNo: string;
        guestName: any;
        zoneAccess: any;
        reason?: undefined;
    }>;
    private logScan;
    getTicketTypes(): Promise<{
        id: string;
        created_at: Date | null;
        name: string;
        updated_at: Date | null;
        price: import("@prisma/client/runtime/library").Decimal;
        min_age: number | null;
        max_age: number | null;
    }[]>;
    getMyTickets(userId: string): Promise<({
        booking_items: ({
            ticket_type: {
                id: string;
                created_at: Date | null;
                name: string;
                updated_at: Date | null;
                price: import("@prisma/client/runtime/library").Decimal;
                min_age: number | null;
                max_age: number | null;
            };
        } & {
            id: string;
            created_at: Date | null;
            booking_id: string;
            quantity: number;
            unit_price: import("@prisma/client/runtime/library").Decimal;
            ticket_type_id: string;
        })[];
    } & {
        id: string;
        status: string | null;
        created_at: Date | null;
        updated_at: Date | null;
        user_id: string;
        booking_no: string;
        total_amount: import("@prisma/client/runtime/library").Decimal;
        payment_method: string | null;
        payment_proof_url: string | null;
        qr_code_token: string | null;
        visit_date: Date;
    })[]>;
}
