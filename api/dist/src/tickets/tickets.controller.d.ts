import { TicketsService } from './tickets.service';
export declare class TicketsController {
    private readonly ticketsService;
    constructor(ticketsService: TicketsService);
    generateTicket(body: any): Promise<{
        success: boolean;
        message: string;
        data: {
            qrCodeToken: string;
        };
    }>;
    verifyTicket(body: any, req: any): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    validateTicket(body: any, req: any): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    getTicketTypes(): Promise<{
        success: boolean;
        data: {
            id: string;
            created_at: Date | null;
            name: string;
            updated_at: Date | null;
            price: import("@prisma/client/runtime/library").Decimal;
            min_age: number | null;
            max_age: number | null;
        }[];
    }>;
    getMyTickets(req: any): Promise<{
        success: boolean;
        data: ({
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
        })[];
    }>;
}
