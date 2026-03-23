import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
    private transporter: nodemailer.Transporter;

    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async generateTicket(bookingId: string) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                user: { include: { profile: true } },
            },
        });

        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        if (booking.status !== 'paid') {
            throw new BadRequestException('Booking is not paid');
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

        // 📧 ส่ง email ตั๋วอิเล็กทรอนิกส์ไปให้ลูกค้า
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
            } catch (err) {
                console.error(`[TicketsService] Failed to send E-Ticket to ${booking.user.email}`, err);
            }
        }

        return { qrCodeToken };
    }

    async verifyTicket(qrToken: string, staffId: string) {
        try {
            const decoded = this.jwtService.verify(qrToken) as any;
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

            // Mark as used
            await this.prisma.booking.update({
                where: { id: booking.id },
                data: { status: 'used' },
            });

            // Log successful scan
            await this.logScan(booking.id, staffId, 'valid');

            return {
                valid: true,
                bookingNo: booking.booking_no,
                guestName: decoded.guest_name,
                zoneAccess: decoded.zone_access,
            };
        } catch (e) {
            return { valid: false, reason: 'Invalid or expired QR token' };
        }
    }

    private async logScan(bookingId: string, staffId: string, result: string) {
        await this.prisma.ticketScan.create({
            data: {
                booking_id: bookingId,
                staff_id: staffId,
                result: result as any,
            },
        });
    }

    // ดึงประเภทตั๋วทั้งหมด (ticket types)
    async getTicketTypes() {
        return this.prisma.ticketType.findMany({
            orderBy: { price: 'asc' },
        });
    }

    // ดึงตั๋วของผู้ใช้ปัจจุบัน
    async getMyTickets(userId: string) {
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
}
