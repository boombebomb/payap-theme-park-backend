import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ZonesService {
    constructor(private prisma: PrismaService) {}

    findAll() {
        return this.prisma.zone.findMany({
            include: { rides: true },
        });
    }

    async findOne(id: string) {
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
            throw new NotFoundException(`Zone with ID ${id} not found`);
        }

        return zone;
    }

    create(data: any) {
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

    async update(id: string, data: any) {
        // Check if zone exists
        await this.findOne(id);

        const updateData: any = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.description !== undefined) updateData.description = data.description;
        if (data.status !== undefined) updateData.status = data.status === 'active' ? 'open' : data.status;
        if (data.icon !== undefined || data.image_url !== undefined) updateData.image_url = data.icon || data.image_url;
        if (data.price !== undefined) updateData.price = Number(data.price);
        if (data.openTime !== undefined) updateData.open_time = data.openTime;
        if (data.closeTime !== undefined) updateData.close_time = data.closeTime;
        if (data.model !== undefined || data.model_url !== undefined) updateData.model_url = data.model || data.model_url;
        if (data.color !== undefined) updateData.color = data.color;

        return this.prisma.zone.update({
            where: { id },
            data: updateData,
        });
    }

    async remove(id: string) {
        // Check if zone exists
        await this.findOne(id);

        return this.prisma.zone.delete({
            where: { id },
        });
    }

    async toggleStatus(id: string) {
        const zone = await this.prisma.zone.findUnique({ where: { id } });
        if (!zone) {
            throw new NotFoundException(`Zone with ID ${id} not found`);
        }

        const newStatus = zone.status === 'suspended' ? 'open' : 'suspended';
        return this.prisma.zone.update({
            where: { id },
            data: { status: newStatus },
        });
    }
}
