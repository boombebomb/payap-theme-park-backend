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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RidesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let RidesService = class RidesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.ride.findMany({
            include: {
                zone: true,
                ride_rounds: true,
            },
        });
    }
    async findOne(id) {
        const ride = await this.prisma.ride.findUnique({
            where: { id },
            include: {
                zone: true,
                ride_rounds: {
                    where: {
                        start_time: {
                            gte: new Date(),
                        },
                    },
                    orderBy: {
                        start_time: 'asc',
                    },
                },
            },
        });
        if (!ride) {
            throw new common_1.NotFoundException(`Ride with ID ${id} not found`);
        }
        return ride;
    }
    async getRounds(rideId, dateStr) {
        const query = { ride_id: rideId };
        if (dateStr) {
            const startOfDay = new Date(dateStr);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(dateStr);
            endOfDay.setUTCHours(23, 59, 59, 999);
            query.start_time = { gte: startOfDay, lte: endOfDay };
        }
        return this.prisma.rideRound.findMany({
            where: query,
            orderBy: { start_time: 'asc' },
        });
    }
    async addRound(rideId, data) {
        await this.findOne(rideId);
        return this.prisma.rideRound.create({
            data: {
                ride_id: rideId,
                start_time: new Date(data.start_time),
                end_time: new Date(data.end_time),
                reserved_seats: 0,
                status: 'scheduled',
            }
        });
    }
    create(data) {
        return this.prisma.ride.create({
            data,
            include: { zone: true },
        });
    }
    async update(id, data) {
        await this.findOne(id);
        return this.prisma.ride.update({
            where: { id },
            data,
            include: { zone: true },
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.ride.delete({
            where: { id },
        });
    }
};
exports.RidesService = RidesService;
exports.RidesService = RidesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RidesService);
//# sourceMappingURL=rides.service.js.map