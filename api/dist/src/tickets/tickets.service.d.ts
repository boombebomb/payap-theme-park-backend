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
}
