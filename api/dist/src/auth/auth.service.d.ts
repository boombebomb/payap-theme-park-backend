import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    private prisma;
    private transporter;
    constructor(usersService: UsersService, jwtService: JwtService, prisma: PrismaService);
    validateUser(email: string, pass: string): Promise<any>;
    generateOTP(email: string, userId: string): Promise<{
        otpRef: string;
        expiresIn: number;
    }>;
    verifyOTP(email: string, otpCode: string, otpRef: string): Promise<string>;
    loginWithToken(userId: string, role: string): Promise<{
        access_token: string;
    }>;
    resetPassword(userId: string, newPassword: string): Promise<void>;
    register(data: any): Promise<{
        id: string;
        email: string;
        encrypted_password: string;
        role: string | null;
        status: string | null;
        created_at: Date | null;
        last_sign_in_at: Date | null;
    } & {
        profile: import("@prisma/client").Profile;
    }>;
}
