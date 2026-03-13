import { Injectable, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
    private transporter: nodemailer.Transporter;

    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private prisma: PrismaService,
    ) {
        // Setup SMTP transporter for sending OTP emails
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false, // true for 465, false for 587
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOneByEmail(email);
        if (user && await bcrypt.compare(pass, user.encrypted_password)) {
            const { encrypted_password, ...result } = user;
            return result;
        }
        return null;
    }

    /**
     * Generate OTP and send via SMTP email (for forgot-password only)
     */
    async generateOTP(email: string, userId: string): Promise<{ otpRef: string, expiresIn: number }> {
        const rawOtp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
        const otpHash = await bcrypt.hash(rawOtp, 10);
        const otpRef = Math.random().toString(36).substring(2, 8).toUpperCase(); // 6 char ref

        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 5);

        await this.prisma.otpRecord.create({
            data: {
                user_id: userId,
                email,
                otp_hash: otpHash,
                otp_ref: otpRef,
                expires_at: expiresAt,
            }
        });

        // Send OTP via real SMTP email
        try {
            await this.transporter.sendMail({
                from: process.env.SMTP_FROM || process.env.SMTP_USER,
                to: email,
                subject: '🎢 Payap Theme Park - รหัส OTP สำหรับรีเซ็ตรหัสผ่าน',
                html: `
                    <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px;">
                        <div style="background: white; border-radius: 12px; padding: 32px; text-align: center;">
                            <h1 style="color: #667eea; margin-bottom: 8px;">🎢 Payap Theme Park</h1>
                            <p style="color: #64748b; font-size: 14px; margin-bottom: 24px;">รหัส OTP สำหรับรีเซ็ตรหัสผ่านของคุณ</p>
                            
                            <div style="background: #f8fafc; border: 2px dashed #667eea; border-radius: 12px; padding: 20px; margin: 16px 0;">
                                <p style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #1e293b; margin: 0;">${rawOtp}</p>
                            </div>
                            
                            <p style="color: #94a3b8; font-size: 12px; margin-top: 8px;">รหัสอ้างอิง (Ref): <strong>${otpRef}</strong></p>
                            <p style="color: #ef4444; font-size: 12px; margin-top: 16px;">⏰ รหัส OTP จะหมดอายุภายใน 5 นาที</p>
                            
                            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                            <p style="color: #94a3b8; font-size: 11px;">หากคุณไม่ได้ร้องขอ OTP นี้ กรุณาเพิกเฉยข้อความนี้</p>
                        </div>
                    </div>
                `,
            });
            console.log(`[AuthService] ✅ OTP email sent to ${email} | Ref: ${otpRef}`);
        } catch (error) {
            console.error(`[AuthService] ❌ Failed to send OTP email:`, error);
            // Still log OTP to console as fallback
            console.log(`[AuthService] 📧 FALLBACK - OTP for ${email}: ${rawOtp} | Ref: ${otpRef}`);
        }

        return { otpRef, expiresIn: 300 }; // 300 seconds (5 mins)
    }

    async verifyOTP(email: string, otpCode: string, otpRef: string): Promise<string> {
        const record = await this.prisma.otpRecord.findUnique({ where: { otp_ref: otpRef } });
        if (!record) {
            throw new BadRequestException('OTP Reference not found');
        }

        if (record.email !== email) {
            throw new BadRequestException('Email mismatch');
        }

        if (new Date() > record.expires_at) {
            throw new BadRequestException('OTP Expired');
        }

        if ((record.attempts ?? 0) >= 5) {
            throw new BadRequestException('Too many failed attempts. Try again later.');
        }

        const isMatch = await bcrypt.compare(otpCode, record.otp_hash);
        if (!isMatch) {
            await this.prisma.otpRecord.update({
                where: { id: record.id },
                data: { attempts: (record.attempts ?? 0) + 1 }
            });
            throw new BadRequestException('Invalid OTP Code');
        }

        return record.user_id;
    }

    async loginWithToken(userId: string, role: string) {
        const payload = { sub: userId, role: role };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    /**
     * Reset password for a user
     */
    async resetPassword(userId: string, newPassword: string) {
        const encryptedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { id: userId },
            data: { encrypted_password: encryptedPassword },
        });
    }

    async register(data: any) {
        return this.usersService.create(data);
    }
}
