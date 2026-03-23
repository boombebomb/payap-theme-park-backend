import { BookingService } from './booking.service';
import { PaymentsService } from '../payments/payments.service';
export declare class BookingController {
    private bookingService;
    private paymentsService;
    constructor(bookingService: BookingService, paymentsService: PaymentsService);
    calculatePrice(body: any): Promise<{
        success: boolean;
        data: {
            total: number;
            breakdown: {
                ticketTypeName: string;
                quantity: any;
                unitPrice: number;
                subtotal: number;
            }[];
        };
    }>;
    createBooking(body: any, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
            chargeId: any;
            qrPromptPay: any;
            expiresIn: string;
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            user_id: string;
            booking_no: string;
            total_amount: import("@prisma/client/runtime/library").Decimal;
            payment_method: string | null;
            payment_proof_url: string | null;
            qr_code_token: string | null;
            visit_date: Date;
        };
    }>;
    getHistory(req: any): Promise<{
        success: boolean;
        data: ({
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
                        extra_price: import("@prisma/client/runtime/library").Decimal | null;
                        capacity_per_round: number | null;
                        duration: string | null;
                        model_3d_url: string | null;
                    };
                } & {
                    id: string;
                    status: string | null;
                    created_at: Date | null;
                    updated_at: Date | null;
                    start_time: Date;
                    ride_id: string;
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
                    price: import("@prisma/client/runtime/library").Decimal;
                    min_age: number | null;
                    max_age: number | null;
                };
            } & {
                id: string;
                created_at: Date | null;
                booking_id: string;
                quantity: number;
                unit_price: import("@prisma/client/runtime/library").Decimal;
                ticket_type_id: string;
            })[];
        } & {
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            user_id: string;
            booking_no: string;
            total_amount: import("@prisma/client/runtime/library").Decimal;
            payment_method: string | null;
            payment_proof_url: string | null;
            qr_code_token: string | null;
            visit_date: Date;
        })[];
    }>;
    getDetail(id: string, req: any): Promise<{
        success: boolean;
        data: {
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
                        extra_price: import("@prisma/client/runtime/library").Decimal | null;
                        capacity_per_round: number | null;
                        duration: string | null;
                        model_3d_url: string | null;
                    };
                } & {
                    id: string;
                    status: string | null;
                    created_at: Date | null;
                    updated_at: Date | null;
                    start_time: Date;
                    ride_id: string;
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
                    price: import("@prisma/client/runtime/library").Decimal;
                    min_age: number | null;
                    max_age: number | null;
                };
            } & {
                id: string;
                created_at: Date | null;
                booking_id: string;
                quantity: number;
                unit_price: import("@prisma/client/runtime/library").Decimal;
                ticket_type_id: string;
            })[];
            payments: {
                id: string;
                status: string | null;
                created_at: Date | null;
                booking_id: string;
                transaction_id: string;
                amount: import("@prisma/client/runtime/library").Decimal;
            }[];
        } & {
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            user_id: string;
            booking_no: string;
            total_amount: import("@prisma/client/runtime/library").Decimal;
            payment_method: string | null;
            payment_proof_url: string | null;
            qr_code_token: string | null;
            visit_date: Date;
        };
    }>;
}
