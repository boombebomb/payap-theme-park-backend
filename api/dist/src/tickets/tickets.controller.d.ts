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
}
