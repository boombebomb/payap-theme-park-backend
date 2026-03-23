"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketsService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const nodemailer = __importStar(require("nodemailer"));
const prisma_service_1 = require("../prisma/prisma.service");
let TicketsService = class TicketsService {
    prisma;
    jwtService;
    transporter;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    async generateTicket(bookingId) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                user: { include: { profile: true } },
            },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        if (booking.status !== 'paid') {
            throw new common_1.BadRequestException('Booking is not paid');
        }
        const payload = {
            sub: bookingId,
            booking_no: booking.booking_no,
            valid_date: booking.visit_date.toISOString(),
            zone_access: 'All Zones',
            guest_name: booking.user.profile?.first_name || 'Guest',
        };
        const qrCodeToken = this.jwtService.sign(payload, { expiresIn: '1d' });
        await this.prisma.booking.update({
            where: { id: bookingId },
            data: { qr_code_token: qrCodeToken },
        });
        if (booking.user?.email) {
            try {
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${qrCodeToken}`;
                await this.transporter.sendMail({
                    from: `"Payap Park" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
                    to: booking.user.email,
                    subject: '🎫 ยืนยันการจองและตั๋วอิเล็กทรอนิกส์ - Payap Park',
                    html: `
                        <h2>ขอบคุณที่ทำการจองกับ Payap Park!</h2>
                        <p>รหัสการจอง: <strong>${booking.booking_no}</strong></p>
                        <p>วันที่เข้าชม: <strong>${new Date(booking.visit_date).toLocaleDateString('th-TH')}</strong></p>
                        <p>ชื่อผู้เข้าชม: <strong>${payload.guest_name}</strong></p>
                        <br/>
                        <p>กรุณาแสดง QR Code ด้านล่างนี้ที่ประตูทางเข้า:</p>
                        <img src="${qrUrl}" alt="E-Ticket QR Code" style="margin: 20px 0; border: 2px solid #ddd; border-radius: 12px; padding: 10px;" />
                        <br/>
                        <p><i>โปรดเก็บรักษารหัสและ QR Code นี้ไว้อย่างปลอดภัย</i></p>
                        <br/>
                        <p>ขอให้สนุกกับสวนสนุกของเรา!<br/>ทีมงาน Payap Park</p>
                    `,
                });
                console.log(`[TicketsService] E-Ticket email sent to ${booking.user.email}`);
            }
            catch (err) {
                console.error(`[TicketsService] Failed to send E-Ticket to ${booking.user.email}`, err);
            }
        }
        return { qrCodeToken };
    }
    async verifyTicket(qrToken, staffId) {
        try {
            const decoded = this.jwtService.verify(qrToken);
            const booking = await this.prisma.booking.findUnique({
                where: { id: decoded.sub },
            });
            if (!booking) {
                await this.logScan(decoded.sub, staffId, 'invalid');
                return { valid: false, reason: 'Booking not found' };
            }
            if (booking.status === 'used') {
                await this.logScan(booking.id, staffId, 'already_used');
                return { valid: false, reason: 'Ticket already used' };
            }
            const today = new Date().toISOString().slice(0, 10);
            const visitDate = new Date(booking.visit_date).toISOString().slice(0, 10);
            if (today !== visitDate) {
                await this.logScan(booking.id, staffId, 'wrong_date');
                return { valid: false, reason: 'Ticket not valid for today' };
            }
            await this.prisma.booking.update({
                where: { id: booking.id },
                data: { status: 'used' },
            });
            await this.logScan(booking.id, staffId, 'valid');
            return {
                valid: true,
                bookingNo: booking.booking_no,
                guestName: decoded.guest_name,
                zoneAccess: decoded.zone_access,
            };
        }
        catch (e) {
            return { valid: false, reason: 'Invalid or expired QR token' };
        }
    }
    async logScan(bookingId, staffId, result) {
        await this.prisma.ticketScan.create({
            data: {
                booking_id: bookingId,
                staff_id: staffId,
                result: result,
            },
        });
    }
    async getTicketTypes() {
        return this.prisma.ticketType.findMany({
            orderBy: { price: 'asc' },
        });
    }
    async getMyTickets(userId) {
        return this.prisma.booking.findMany({
            where: { user_id: userId },
            include: {
                booking_items: {
                    include: { ticket_type: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
};
exports.TicketsService = TicketsService;
exports.TicketsService = TicketsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], TicketsService);
//# sourceMappingURL=tickets.service.js.map