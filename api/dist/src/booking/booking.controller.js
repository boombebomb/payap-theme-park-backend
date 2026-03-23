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
exports.BookingController = void 0;
const common_1 = require("@nestjs/common");
const booking_service_1 = require("./booking.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const optional_jwt_auth_guard_1 = require("../auth/guards/optional-jwt-auth.guard");
const payments_service_1 = require("../payments/payments.service");
let BookingController = class BookingController {
    bookingService;
    paymentsService;
    constructor(bookingService, paymentsService) {
        this.bookingService = bookingService;
        this.paymentsService = paymentsService;
    }
    async calculatePrice(body) {
        if (!body.items || body.items.length === 0) {
            throw new common_1.BadRequestException('Items array required');
        }
        const result = await this.bookingService.calculatePrice(body.items, body.rideRoundId, body.cartItems);
        return { success: true, data: result };
    }
    async createBooking(body, req) {
        let userId = req.user?.id;
        if (!userId && body.guestInfo) {
            userId = await this.bookingService.getOrCreateGuestUser(body.guestInfo.email, body.guestInfo.name);
        }
        if (!userId) {
            throw new common_1.BadRequestException('User ID or Guest Info is required');
        }
        if (!body.visitDate || !body.items || body.items.length === 0) {
            throw new common_1.BadRequestException('Missing required parameters');
        }
        const result = await this.bookingService.createBooking(userId, body.items, new Date(body.visitDate), body.rideRoundId, body.cartItems);
        const paymentData = await this.paymentsService.generatePromptPay(result.id);
        return {
            success: true,
            message: 'Booking created',
            data: {
                ...result,
                chargeId: paymentData.chargeId,
                qrPromptPay: paymentData.qrImage,
                expiresIn: '15m',
            },
        };
    }
    async getHistory(req) {
        const userId = req.user.id;
        const bookings = await this.bookingService.getBookingHistory(userId);
        return { success: true, data: bookings };
    }
    async getDetail(id, req) {
        const booking = await this.bookingService.getBookingById(id);
        return { success: true, data: booking };
    }
};
exports.BookingController = BookingController;
__decorate([
    (0, common_1.Post)('calculate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "calculatePrice", null);
__decorate([
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    (0, common_1.Post)(''),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "createBooking", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "getHistory", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "getDetail", null);
exports.BookingController = BookingController = __decorate([
    (0, common_1.Controller)('booking'),
    __metadata("design:paramtypes", [booking_service_1.BookingService,
        payments_service_1.PaymentsService])
], BookingController);
//# sourceMappingURL=booking.controller.js.map