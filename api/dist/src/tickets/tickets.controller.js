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
exports.TicketsController = void 0;
const common_1 = require("@nestjs/common");
const tickets_service_1 = require("./tickets.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let TicketsController = class TicketsController {
    ticketsService;
    constructor(ticketsService) {
        this.ticketsService = ticketsService;
    }
    async generateTicket(body) {
        if (!body.bookingId)
            throw new common_1.BadRequestException('Missing bookingId');
        const result = await this.ticketsService.generateTicket(body.bookingId);
        return { success: true, message: 'Ticket generated', data: result };
    }
    async verifyTicket(body, req) {
        const staffId = req.user.id;
        const qrToken = body.qrToken || body.qrCode;
        if (!qrToken)
            throw new common_1.BadRequestException('Missing qrToken or qrCode');
        const result = await this.ticketsService.verifyTicket(qrToken, staffId);
        return { success: true, data: result };
    }
    async validateTicket(body, req) {
        const staffId = req.user.id;
        const qrToken = body.qrToken || body.qrCode;
        if (!qrToken)
            throw new common_1.BadRequestException('Missing qrToken or qrCode');
        const result = await this.ticketsService.verifyTicket(qrToken, staffId);
        return { success: true, data: result };
    }
    async getTicketTypes() {
        const types = await this.ticketsService.getTicketTypes();
        return { success: true, data: types };
    }
    async getMyTickets(req) {
        const userId = req.user.id;
        const tickets = await this.ticketsService.getMyTickets(userId);
        return { success: true, data: tickets };
    }
};
exports.TicketsController = TicketsController;
__decorate([
    (0, common_1.Post)('generate-ticket'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "generateTicket", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('verify'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "verifyTicket", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "validateTicket", null);
__decorate([
    (0, common_1.Get)('types'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "getTicketTypes", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('my-tickets'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "getMyTickets", null);
exports.TicketsController = TicketsController = __decorate([
    (0, common_1.Controller)('tickets'),
    __metadata("design:paramtypes", [tickets_service_1.TicketsService])
], TicketsController);
//# sourceMappingURL=tickets.controller.js.map