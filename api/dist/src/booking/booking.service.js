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
exports.BookingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const users_service_1 = require("../users/users.service");
let BookingService = class BookingService {
    prisma;
    usersService;
    constructor(prisma, usersService) {
        this.prisma = prisma;
        this.usersService = usersService;
    }
    async getOrCreateGuestUser(email, name) {
        let user = await this.usersService.findOneByEmail(email);
        if (!user) {
            user = await this.usersService.create({
                email,
                firstName: name,
                passwordHash: '',
            });
        }
        return user.id;
    }
    async calculatePrice(items, rideRoundId, cartItems) {
        const ticketTypes = await this.prisma.ticketType.findMany();
        let total = 0;
        const breakdown = [];
        for (const item of items) {
            const ticketDef = ticketTypes.find((t) => t.id === item.ticketTypeId);
            if (!ticketDef) {
                throw new common_1.BadRequestException(`Ticket type ${item.ticketTypeId} not found`);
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
        if (rideRoundId) {
            const round = await this.prisma.rideRound.findUnique({
                where: { id: rideRoundId },
                include: { ride: true },
            });
            if (!round) {
                throw new common_1.BadRequestException(`Ride round ${rideRoundId} not found`);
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
    async resolveRideRound(cartItems, visitDate) {
        if (!cartItems || cartItems.length === 0)
            return undefined;
        const rc = cartItems.find((c) => c.zone === 'map-05');
        if (rc && rc.time) {
            const [hh, mm] = rc.time.split(':');
            const targetDate = new Date(visitDate.toISOString().split('T')[0] + 'T00:00:00.000Z');
            targetDate.setUTCHours(Number(hh) - 7, Number(mm), 0, 0);
            const rollerRide = await this.prisma.ride.findFirst({
                where: { name: { contains: 'Roller' } }
            });
            if (rollerRide) {
                const rounds = await this.prisma.rideRound.findMany({
                    where: { ride_id: rollerRide.id }
                });
                const match = rounds.find(r => {
                    const rDate = r.start_time.toISOString().split('T')[0];
                    const vDate = visitDate.toISOString().split('T')[0];
                    const hrsStr = r.start_time.getUTCHours().toString().padStart(2, '0');
                    const minStr = r.start_time.getUTCMinutes().toString().padStart(2, '0');
                    const localHr = (r.start_time.getUTCHours() + 7) % 24;
                    const timeStr = `${localHr.toString().padStart(2, '0')}:${minStr}`;
                    return rDate === vDate && timeStr === rc.time;
                });
                if (match)
                    return match.id;
            }
        }
        return undefined;
    }
    async createBooking(userId, items, visitDate, rideRoundId, cartItems) {
        const resolvedRoundId = rideRoundId || await this.resolveRideRound(cartItems || [], visitDate);
        const { total } = await this.calculatePrice(items, resolvedRoundId, cartItems);
        return this.prisma.$transaction(async (tx) => {
            const bookingNo = `BK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
            const booking = await tx.booking.create({
                data: {
                    user_id: userId,
                    booking_no: bookingNo,
                    total_amount: total,
                    visit_date: visitDate,
                    status: 'pending_payment',
                },
            });
            for (const item of items) {
                const ticketType = await tx.ticketType.findUnique({
                    where: { id: item.ticketTypeId },
                });
                if (!ticketType) {
                    throw new common_1.BadRequestException(`Ticket type ${item.ticketTypeId} not found`);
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
            if (resolvedRoundId) {
                const seats = items.reduce((acc, curr) => acc + curr.quantity, 0);
                await this.reserveSeat(tx, booking.id, resolvedRoundId, seats);
            }
            return booking;
        });
    }
    async reserveSeat(tx, bookingId, rideRoundId, seats) {
        const updatedCount = await tx.$executeRaw `
            UPDATE ride_rounds
            SET reserved_seats = COALESCE(reserved_seats, 0) + ${seats}
            FROM rides
            WHERE ride_rounds.id = CAST(${rideRoundId} AS uuid)
              AND ride_rounds.ride_id = rides.id
              AND (rides.capacity_per_round = 0 OR rides.capacity_per_round >= COALESCE(ride_rounds.reserved_seats, 0) + ${seats})
        `;
        if (updatedCount === 0) {
            throw new common_1.BadRequestException('Not enough seats available or ride round not found.');
        }
        await tx.rideReservation.create({
            data: {
                booking_id: bookingId,
                ride_round_id: rideRoundId,
                seats,
                status: 'confirmed',
            },
        });
    }
    async getBookingHistory(userId) {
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
    async getBookingById(id) {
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
            throw new common_1.NotFoundException(`Booking with ID ${id} not found`);
        }
        return booking;
    }
};
exports.BookingService = BookingService;
exports.BookingService = BookingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        users_service_1.UsersService])
], BookingService);
//# sourceMappingURL=booking.service.js.map