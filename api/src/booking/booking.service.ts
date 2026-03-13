import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { UsersService } from '../users/users.service';

@Injectable()
export class BookingService {
    constructor(
        private prisma: PrismaService,
        private usersService: UsersService,
    ) { }

    async getOrCreateGuestUser(email: string, name: string): Promise<string> {
        let user = await this.usersService.findOneByEmail(email);
        if (!user) {
            user = await this.usersService.create({
                email,
                firstName: name,
                passwordHash: '', // Guests don't have passwords
            });
        }
        return user.id;
    }

    /**
     * Calculate total price for booking items + ride reservation (if any)
     */
    async calculatePrice(
        items: { ticketTypeId: string; quantity: number }[],
        rideRoundId?: string,
        cartItems?: any[],
    ) {
        const ticketTypes = await this.prisma.ticketType.findMany();
        let total = 0;
        const breakdown = [];

        // Calculate ticket prices
        for (const item of items) {
            const ticketDef = ticketTypes.find((t) => t.id === item.ticketTypeId);
            if (!ticketDef) {
                throw new BadRequestException(`Ticket type ${item.ticketTypeId} not found`);
            }

            const unitPrice = Number(ticketDef.price);
            const subtotal = unitPrice * item.quantity;
            total += subtotal;

            breakdown.push({
                ticketTypeName: ticketDef.name,
                quantity: item.quantity,
                unitPrice,
                subtotal,
            });
        }

        // Add ride extra price if applicable
        if (rideRoundId) {
            const round = await this.prisma.rideRound.findUnique({
                where: { id: rideRoundId },
                include: { ride: true },
            });

            if (!round) {
                throw new BadRequestException(`Ride round ${rideRoundId} not found`);
            }

            const extraPrice = Number(round.ride.extra_price || 0);
            const seats = items.reduce((acc, curr) => acc + curr.quantity, 0);
            const subtotal = extraPrice * seats;
            total += subtotal;

            breakdown.push({
                ticketTypeName: `Ride Reservation: ${round.ride.name}`,
                quantity: seats,
                unitPrice: extraPrice,
                subtotal,
            });
        }

        // Apply fallback extra charges from missing rounds (legacy frontend items)
        if (cartItems && cartItems.length > 0) {
            let extraAmount = 0;
            for (const c of cartItems) {
                const qty = (c.adults || 0) + (c.children || 0) + (c.toddlers || 0);
                if (c.zone === 'map-02' && !rideRoundId) {
                    extraAmount += qty * 1200;
                    breakdown.push({
                        ticketTypeName: `Extra: 4D Adventure`,
                        quantity: qty,
                        unitPrice: 1200,
                        subtotal: qty * 1200,
                    });
                }
                // If rideRoundId failed to generate properly for roller coaster
                if (c.zone === 'map-05' && !rideRoundId) {
                    extraAmount += qty * 300;
                    breakdown.push({
                        ticketTypeName: `Extra: Roller Coaster`,
                        quantity: qty,
                        unitPrice: 300,
                        subtotal: qty * 300,
                    });
                }
            }
            total += extraAmount;
        }

        return { total, breakdown };
    }

    async resolveRideRound(cartItems: any[], visitDate: Date): Promise<string | undefined> {
        if (!cartItems || cartItems.length === 0) return undefined;
        
        const rc = cartItems.find((c: any) => c.zone === 'map-05');
        if (rc && rc.time) {
            const [hh, mm] = rc.time.split(':');
            const targetDate = new Date(visitDate.toISOString().split('T')[0] + 'T00:00:00.000Z');
            // Shift to UTC hours matching timezone
            targetDate.setUTCHours(Number(hh) - 7, Number(mm), 0, 0); // Hacky timezone offset
            
            // Actually, we can just find any ride round that matches the HH:MM locally
            const rollerRide = await this.prisma.ride.findFirst({
                where: { name: { contains: 'Roller' } }
            });
            if (rollerRide) {
                // To avoid time zone issues: fetch rounds for that ride and filter in memory
                const rounds = await this.prisma.rideRound.findMany({
                    where: { ride_id: rollerRide.id }
                });
                const match = rounds.find(r => {
                    // Check if date matches
                    const rDate = r.start_time.toISOString().split('T')[0];
                    const vDate = visitDate.toISOString().split('T')[0];
                    // Also check time 
                    const hrsStr = r.start_time.getUTCHours().toString().padStart(2, '0');
                    const minStr = r.start_time.getUTCMinutes().toString().padStart(2, '0');
                    // In TH, local time is UTC+7
                    const localHr = (r.start_time.getUTCHours() + 7) % 24;
                    const timeStr = `${localHr.toString().padStart(2, '0')}:${minStr}`;
                    return rDate === vDate && timeStr === rc.time;
                });
                
                if (match) return match.id;
            }
        }
        return undefined;
    }

    /**
     * Create booking with items and optional ride reservation
     * Uses transaction to ensure atomicity
     */
    async createBooking(
        userId: string,
        items: { ticketTypeId: string; quantity: number }[],
        visitDate: Date,
        rideRoundId?: string,
        cartItems?: any[],
    ) {
        // Resolve Ride Round ID from DB if frontend is mocked
        const resolvedRoundId = rideRoundId || await this.resolveRideRound(cartItems || [], visitDate);

        const { total } = await this.calculatePrice(items, resolvedRoundId, cartItems);

        return this.prisma.$transaction(async (tx) => {
            // Generate booking number
            const bookingNo = `BK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

            // Create booking
            const booking = await tx.booking.create({
                data: {
                    user_id: userId,
                    booking_no: bookingNo,
                    total_amount: total,
                    visit_date: visitDate,
                    status: 'pending_payment',
                },
            });

            // Create booking items
            for (const item of items) {
                const ticketType = await tx.ticketType.findUnique({
                    where: { id: item.ticketTypeId },
                });

                if (!ticketType) {
                    throw new BadRequestException(`Ticket type ${item.ticketTypeId} not found`);
                }

                await tx.bookingItem.create({
                    data: {
                        booking_id: booking.id,
                        ticket_type_id: item.ticketTypeId,
                        quantity: item.quantity,
                        unit_price: Number(ticketType.price),
                    },
                });
            }

            // Create ride reservation if applicable
            if (resolvedRoundId) {
                const seats = items.reduce((acc, curr) => acc + curr.quantity, 0);
                await this.reserveSeat(tx, booking.id, resolvedRoundId, seats);
            }

            return booking;
        });
    }

    /**
     * Reserve seat for ride (atomic operation with row-level locking)
     * CRITICAL: Prevents overbooking
     */
    private async reserveSeat(
        tx: Prisma.TransactionClient,
        bookingId: string,
        rideRoundId: string,
        seats: number,
    ) {
        // Concurrency Safe Update via Raw SQL (Atomic DB-level Guard)
        // This prevents Overbooking during high traffic by checking the capacity directly inside the DB row-level transaction
        const updatedCount = await tx.$executeRaw`
            UPDATE ride_rounds
            SET reserved_seats = COALESCE(reserved_seats, 0) + ${seats}
            FROM rides
            WHERE ride_rounds.id = CAST(${rideRoundId} AS uuid)
              AND ride_rounds.ride_id = rides.id
              AND (rides.capacity_per_round = 0 OR rides.capacity_per_round >= COALESCE(ride_rounds.reserved_seats, 0) + ${seats})
        `;

        if (updatedCount === 0) {
            throw new BadRequestException('Not enough seats available or ride round not found.');
        }

        // Create reservation record
        await tx.rideReservation.create({
            data: {
                booking_id: bookingId,
                ride_round_id: rideRoundId,
                seats,
                status: 'confirmed',
            },
        });
    }

    /**
     * Get booking history for a user
     */
    async getBookingHistory(userId: string) {
        return this.prisma.booking.findMany({
            where: { user_id: userId },
            include: {
                booking_items: {
                    include: {
                        ticket_type: true,
                    },
                },
                ride_reservations: {
                    include: {
                        ride_round: {
                            include: {
                                ride: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    /**
     * Get booking by ID
     */
    async getBookingById(id: string) {
        const booking = await this.prisma.booking.findUnique({
            where: { id },
            include: {
                user: {
                    include: { profile: true },
                },
                booking_items: {
                    include: { ticket_type: true },
                },
                ride_reservations: {
                    include: {
                        ride_round: {
                            include: { ride: true },
                        },
                    },
                },
                payments: true,
            },
        });

        if (!booking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }

        return booking;
    }
}
