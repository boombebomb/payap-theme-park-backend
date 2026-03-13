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
exports.ZonesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ZonesService = class ZonesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.zone.findMany({
            include: { rides: true },
        });
    }
    async findOne(id) {
        const zone = await this.prisma.zone.findUnique({
            where: { id },
            include: {
                rides: {
                    include: {
                        ride_rounds: true,
                    },
                },
            },
        });
        if (!zone) {
            throw new common_1.NotFoundException(`Zone with ID ${id} not found`);
        }
        return zone;
    }
    create(data) {
        return this.prisma.zone.create({
            data: {
                name: data.name,
                description: data.description,
                status: data.status === 'active' ? 'open' : (data.status || 'open'),
                image_url: data.icon || data.image_url,
                price: data.price ? Number(data.price) : 0,
                open_time: data.openTime || '09:00',
                close_time: data.closeTime || '18:00',
                model_url: data.model || data.model_url,
                color: data.color || '#3b82f6',
            },
        });
    }
    async update(id, data) {
        await this.findOne(id);
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.description !== undefined)
            updateData.description = data.description;
        if (data.status !== undefined)
            updateData.status = data.status === 'active' ? 'open' : data.status;
        if (data.icon !== undefined || data.image_url !== undefined)
            updateData.image_url = data.icon || data.image_url;
        if (data.price !== undefined)
            updateData.price = Number(data.price);
        if (data.openTime !== undefined)
            updateData.open_time = data.openTime;
        if (data.closeTime !== undefined)
            updateData.close_time = data.closeTime;
        if (data.model !== undefined || data.model_url !== undefined)
            updateData.model_url = data.model || data.model_url;
        if (data.color !== undefined)
            updateData.color = data.color;
        return this.prisma.zone.update({
            where: { id },
            data: updateData,
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.zone.delete({
            where: { id },
        });
    }
    async toggleStatus(id) {
        const zone = await this.prisma.zone.findUnique({ where: { id } });
        if (!zone) {
            throw new common_1.NotFoundException(`Zone with ID ${id} not found`);
        }
        const newStatus = zone.status === 'suspended' ? 'open' : 'suspended';
        return this.prisma.zone.update({
            where: { id },
            data: { status: newStatus },
        });
    }
};
exports.ZonesService = ZonesService;
exports.ZonesService = ZonesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ZonesService);
//# sourceMappingURL=zones.service.js.map