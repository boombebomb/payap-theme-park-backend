import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { UsersService } from '../users/users.service';
export declare class BookingService {
    private prisma;
    private usersService;
    constructor(prisma: PrismaService, usersService: UsersService);
    getOrCreateGuestUser(email: string, name: string): Promise<string>;
    calculatePrice(items: {
        ticketTypeId: string;
        quantity: number;
    }[], rideRoundId?: string, cartItems?: any[]): Promise<{
        total: number;
        breakdown: {
            ticketTypeName: string;
            quantity: any;
            unitPrice: number;
            subtotal: number;
        }[];
    }>;
    resolveRideRound(cartItems: any[], visitDate: Date): Promise<string | undefined>;
    createBooking(userId: string, items: {
        ticketTypeId: string;
        quantity: number;
    }[], visitDate: Date, rideRoundId?: string, cartItems?: any[]): Promise<{
        id: string;
        status: string | null;
        created_at: Date | null;
        updated_at: Date | null;
        user_id: string;
        booking_no: string;
        total_amount: Prisma.Decimal;
        payment_method: string | null;
        payment_proof_url: string | null;
        qr_code_token: string | null;
        visit_date: Date;
    }>;
    private reserveSeat;
    getBookingHistory(userId: string): Promise<({
        ride_reservations: ({
            ride_round: {
                ride: {
                    id: string;
                    status: string | null;
                    created_at: Date | null;
                    name: string;
                    updated_at: Date | null;
                    description: string | null;
                    zone_id: string;
                    extra_price: Prisma.Decimal | null;
                    capacity_per_round: number | null;
                    duration: string | null;
                    model_3d_url: string | null;
                };
            } & {
                id: string;
                status: string | null;
                created_at: Date | null;
                updated_at: Date | null;
                ride_id: string;
                start_time: Date;
                end_time: Date;
                reserved_seats: number | null;
            };
        } & {
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            booking_id: string;
            seats: number;
            ride_round_id: string;
        })[];
        booking_items: ({
            ticket_type: {
                id: string;
                created_at: Date | null;
                name: string;
                updated_at: Date | null;
                price: Prisma.Decimal;
                min_age: number | null;
                max_age: number | null;
            };
        } & {
            id: string;
            created_at: Date | null;
            booking_id: string;
            quantity: number;
            unit_price: Prisma.Decimal;
            ticket_type_id: string;
        })[];
    } & {
        id: string;
        status: string | null;
        created_at: Date | null;
        updated_at: Date | null;
        user_id: string;
        booking_no: string;
        total_amount: Prisma.Decimal;
        payment_method: string | null;
        payment_proof_url: string | null;
        qr_code_token: string | null;
        visit_date: Date;
    })[]>;
    getBookingById(id: string): Promise<{
        user: {
            profile: {
                id: string;
                created_at: Date | null;
                first_name: string | null;
                last_name: string | null;
                citizen_id: string | null;
                phone_number: string | null;
                address: string | null;
                line_id: string | null;
                updated_at: Date | null;
            } | null;
        } & {
            id: string;
            email: string;
            encrypted_password: string;
            role: string | null;
            status: string | null;
            created_at: Date | null;
            last_sign_in_at: Date | null;
        };
        ride_reservations: ({
            ride_round: {
                ride: {
                    id: string;
                    status: string | null;
                    created_at: Date | null;
                    name: string;
                    updated_at: Date | null;
                    description: string | null;
                    zone_id: string;
                    extra_price: Prisma.Decimal | null;
                    capacity_per_round: number | null;
                    duration: string | null;
                    model_3d_url: string | null;
                };
            } & {
                id: string;
                status: string | null;
                created_at: Date | null;
                updated_at: Date | null;
                ride_id: string;
                start_time: Date;
                end_time: Date;
                reserved_seats: number | null;
            };
        } & {
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            booking_id: string;
            seats: number;
            ride_round_id: string;
        })[];
        booking_items: ({
            ticket_type: {
                id: string;
                created_at: Date | null;
                name: string;
                updated_at: Date | null;
                price: Prisma.Decimal;
                min_age: number | null;
                max_age: number | null;
            };
        } & {
            id: string;
            created_at: Date | null;
            booking_id: string;
            quantity: number;
            unit_price: Prisma.Decimal;
            ticket_type_id: string;
        })[];
        payments: {
            id: string;
            status: string | null;
            created_at: Date | null;
            booking_id: string;
            transaction_id: string;
            amount: Prisma.Decimal;
        }[];
    } & {
        id: string;
        status: string | null;
        created_at: Date | null;
        updated_at: Date | null;
        user_id: string;
        booking_no: string;
        total_amount: Prisma.Decimal;
        payment_method: string | null;
        payment_proof_url: string | null;
        qr_code_token: string | null;
        visit_date: Date;
    }>;
}
