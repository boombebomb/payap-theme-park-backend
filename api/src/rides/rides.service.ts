import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RidesService {
    constructor(private prisma: PrismaService) { }

    findAll() {
        return this.prisma.ride.findMany({
            include: {
                zone: true,
                ride_rounds: true,
            },
        });
    }

    async findOne(id: string) {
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
            throw new NotFoundException(`Ride with ID ${id} not found`);
        }

        return ride;
    }

    async getRounds(rideId: string, dateStr?: string) {
        const query: any = { ride_id: rideId };
        if (dateStr) {
            const startOfDay = new Date(dateStr);
            startOfDay.setUTCHours(0,0,0,0);
            const endOfDay = new Date(dateStr);
            endOfDay.setUTCHours(23,59,59,999);
            query.start_time = { gte: startOfDay, lte: endOfDay };
        }
        return this.prisma.rideRound.findMany({
            where: query,
            orderBy: { start_time: 'asc' },
        });
    }

    async addRound(rideId: string, data: { start_time: string, end_time: string }) {
        // Ensure ride exists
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

    create(data: {
        zone_id: string;
        name: string;
        description?: string;
        extra_price?: number;
        capacity_per_round?: number;
        status?: 'active' | 'inactive' | 'maintenance';
        model_3d_url?: string;
    }) {
        return this.prisma.ride.create({
            data,
            include: { zone: true },
        });
    }

    async update(
        id: string,
        data: {
            name?: string;
            description?: string;
            extra_price?: number;
            capacity_per_round?: number;
            status?: 'active' | 'inactive' | 'maintenance';
            model_3d_url?: string;
        },
    ) {
        await this.findOne(id);

        return this.prisma.ride.update({
            where: { id },
            data,
            include: { zone: true },
        });
    }

    async remove(id: string) {
        await this.findOne(id);

        return this.prisma.ride.delete({
            where: { id },
        });
    }
}
