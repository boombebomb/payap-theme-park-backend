import { Controller, Post, Get, Body, UnauthorizedException, BadRequestException, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService,
    ) { }

    /**
     * Login - returns JWT token directly (no OTP)
     */
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() body: any) {
        if (!body.email || !body.password) {
            throw new BadRequestException('Email and password required');
        }

        const user = await this.authService.validateUser(body.email, body.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const { access_token } = await this.authService.loginWithToken(user.id, user.role);

        return {
            success: true,
            message: 'Login successful',
            data: {
                token: access_token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    firstName: user.profile?.first_name,
                    lastName: user.profile?.last_name,
                }
            }
        };
    }

    /**
     * Forgot Password - sends OTP to user email via SMTP
     */
    @Post('forgot-password')
    @HttpCode(HttpStatus.OK)
    async forgotPassword(@Body() body: any) {
        if (!body.email) {
            throw new BadRequestException('Email is required');
        }

        const user = await this.usersService.findOneByEmail(body.email);
        if (!user) {
            // Don't reveal if user exists - always return success
            return {
                success: true,
                message: 'If this email exists, an OTP has been sent.',
                data: { otpRef: 'N/A', expiresIn: 300 }
            };
        }

        const { otpRef, expiresIn } = await this.authService.generateOTP(user.email, user.id);

        return {
            success: true,
            message: 'OTP sent to email',
            data: { otpRef, expiresIn }
        };
    }

    /**
     * Verify OTP - for password reset flow
     */
    @Post('verify-otp')
    @HttpCode(HttpStatus.OK)
    async verifyOtp(@Body() body: any) {
        if (!body.email || !body.otpCode || !body.otpRef) {
            throw new BadRequestException('Missing parameters');
        }

        const userId = await this.authService.verifyOTP(body.email, body.otpCode, body.otpRef);
        const user = await this.usersService.findUserById(userId);
        const role = user?.role || 'member';

        const { access_token } = await this.authService.loginWithToken(userId, role);

        return {
            success: true,
            data: {
                token: access_token,
                user: {
                    id: userId,
                    email: body.email,
                    role,
                    firstName: user?.profile?.first_name,
                    lastName: user?.profile?.last_name
                }
            }
        };
    }

    /**
     * Reset Password - after OTP verification
     */
    @Post('reset-password')
    @HttpCode(HttpStatus.OK)
    async resetPassword(@Body() body: any) {
        if (!body.email || !body.newPassword || !body.otpCode || !body.otpRef) {
            throw new BadRequestException('Missing parameters');
        }

        // Verify OTP first
        const userId = await this.authService.verifyOTP(body.email, body.otpCode, body.otpRef);

        // Update password
        await this.authService.resetPassword(userId, body.newPassword);

        return {
            success: true,
            message: 'Password reset successfully',
        };
    }

    /**
     * Get current user info
     */
    @Get('me')
    @UseGuards(JwtAuthGuard)
    async me(@Request() req: any) {
        const userId = req.user.sub || req.user.id;
        const user = await this.usersService.findUserById(userId);
        
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        return {
            success: true,
            data: {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.profile?.first_name 
                    ? `${user.profile.first_name} ${user.profile.last_name || ''}`.trim() 
                    : user.email.split('@')[0],
                firstName: user.profile?.first_name || null,
                lastName: user.profile?.last_name || null,
                phone: user.profile?.phone_number || null,
            }
        };
    }

    /**
     * Register new user - returns JWT token directly (auto-login)
     */
    @Post('register')
    async register(@Body() body: any) {
        if (!body.email || !body.password) {
            throw new BadRequestException('Email and password required');
        }

        const user = await this.authService.register({
            email: body.email,
            passwordHash: body.password,
            firstName: body.firstName || body.name?.split(' ')[0] || null,
            lastName: body.lastName || body.name?.split(' ').slice(1).join(' ') || null,
            phone: body.phone,
        });

        // Generate token for auto-login
        const { access_token } = await this.authService.loginWithToken(
            user.id,
            user.role || 'member'
        );

        return {
            success: true,
            message: 'Registration successful',
            data: {
                token: access_token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    name: user.profile?.first_name
                        ? `${user.profile.first_name} ${user.profile.last_name || ''}`.trim()
                        : body.name || user.email.split('@')[0],
                    phone: user.profile?.phone_number || body.phone || null,
                }
            }
        };
    }
}
