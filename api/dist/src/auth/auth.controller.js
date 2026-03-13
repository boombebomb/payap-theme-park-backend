"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const users_service_1 = require("../users/users.service");
const jwt_auth_guard_1 = require("./guards/jwt-auth.guard");
let AuthController = class AuthController {
    authService;
    usersService;
    constructor(authService, usersService) {
        this.authService = authService;
        this.usersService = usersService;
    }
    async login(body) {
        if (!body.email || !body.password) {
            throw new common_1.BadRequestException('Email and password required');
        }
        const user = await this.authService.validateUser(body.email, body.password);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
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
    async forgotPassword(body) {
        if (!body.email) {
            throw new common_1.BadRequestException('Email is required');
        }
        const user = await this.usersService.findOneByEmail(body.email);
        if (!user) {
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
    async verifyOtp(body) {
        if (!body.email || !body.otpCode || !body.otpRef) {
            throw new common_1.BadRequestException('Missing parameters');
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
    async resetPassword(body) {
        if (!body.email || !body.newPassword || !body.otpCode || !body.otpRef) {
            throw new common_1.BadRequestException('Missing parameters');
        }
        const userId = await this.authService.verifyOTP(body.email, body.otpCode, body.otpRef);
        await this.authService.resetPassword(userId, body.newPassword);
        return {
            success: true,
            message: 'Password reset successfully',
        };
    }
    async me(req) {
        const userId = req.user.sub || req.user.id;
        const user = await this.usersService.findUserById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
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
    async register(body) {
        if (!body.email || !body.password) {
            throw new common_1.BadRequestException('Email and password required');
        }
        const user = await this.authService.register({
            email: body.email,
            passwordHash: body.password,
            firstName: body.firstName || body.name?.split(' ')[0] || null,
            lastName: body.lastName || body.name?.split(' ').slice(1).join(' ') || null,
            phone: body.phone,
        });
        const { access_token } = await this.authService.loginWithToken(user.id, user.role || 'member');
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
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('forgot-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    (0, common_1.Post)('verify-otp'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "verifyOtp", null);
__decorate([
    (0, common_1.Post)('reset-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "me", null);
__decorate([
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        users_service_1.UsersService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map