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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
const nodemailer = __importStar(require("nodemailer"));
let AuthService = class AuthService {
    usersService;
    jwtService;
    prisma;
    transporter;
    constructor(usersService, jwtService, prisma) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.prisma = prisma;
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    async validateUser(email, pass) {
        const user = await this.usersService.findOneByEmail(email);
        if (user && await bcrypt.compare(pass, user.encrypted_password)) {
            const { encrypted_password, ...result } = user;
            return result;
        }
        return null;
    }
    async generateOTP(email, userId) {
        const rawOtp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpHash = await bcrypt.hash(rawOtp, 10);
        const otpRef = Math.random().toString(36).substring(2, 8).toUpperCase();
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
        }
        catch (error) {
            console.error(`[AuthService] ❌ Failed to send OTP email:`, error);
            console.log(`[AuthService] 📧 FALLBACK - OTP for ${email}: ${rawOtp} | Ref: ${otpRef}`);
        }
        return { otpRef, expiresIn: 300 };
    }
    async verifyOTP(email, otpCode, otpRef) {
        const record = await this.prisma.otpRecord.findUnique({ where: { otp_ref: otpRef } });
        if (!record) {
            throw new common_1.BadRequestException('OTP Reference not found');
        }
        if (record.email !== email) {
            throw new common_1.BadRequestException('Email mismatch');
        }
        if (new Date() > record.expires_at) {
            throw new common_1.BadRequestException('OTP Expired');
        }
        if ((record.attempts ?? 0) >= 5) {
            throw new common_1.BadRequestException('Too many failed attempts. Try again later.');
        }
        const isMatch = await bcrypt.compare(otpCode, record.otp_hash);
        if (!isMatch) {
            await this.prisma.otpRecord.update({
                where: { id: record.id },
                data: { attempts: (record.attempts ?? 0) + 1 }
            });
            throw new common_1.BadRequestException('Invalid OTP Code');
        }
        return record.user_id;
    }
    async loginWithToken(userId, role) {
        const payload = { sub: userId, role: role };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
    async resetPassword(userId, newPassword) {
        const encryptedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { id: userId },
            data: { encrypted_password: encryptedPassword },
        });
    }
    async register(data) {
        return this.usersService.create(data);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map