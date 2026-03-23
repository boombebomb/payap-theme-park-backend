import { RidesService } from './rides.service';
export declare class RidesController {
    private readonly ridesService;
    constructor(ridesService: RidesService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        zone: {
            id: string;
            status: string | null;
            created_at: Date | null;
            name: string;
            updated_at: Date | null;
            description: string | null;
            image_url: string | null;
            price: import("@prisma/client/runtime/library").Decimal | null;
            open_time: string | null;
            close_time: string | null;
            model_url: string | null;
            color: string | null;
        };
        ride_rounds: {
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            start_time: Date;
            ride_id: string;
            end_time: Date;
            reserved_seats: number | null;
        }[];
    } & {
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
    })[]>;
    findOne(id: string): Promise<{
        zone: {
            id: string;
            status: string | null;
            created_at: Date | null;
            name: string;
            updated_at: Date | null;
            description: string | null;
            image_url: string | null;
            price: import("@prisma/client/runtime/library").Decimal | null;
            open_time: string | null;
            close_time: string | null;
            model_url: string | null;
            color: string | null;
        };
        ride_rounds: {
            id: string;
            status: string | null;
            created_at: Date | null;
            updated_at: Date | null;
            start_time: Date;
            ride_id: string;
            end_time: Date;
            reserved_seats: number | null;
        }[];
    } & {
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
    }>;
    getRounds(id: string, date?: string): Promise<{
        id: string;
        status: string | null;
        created_at: Date | null;
        updated_at: Date | null;
        start_time: Date;
        ride_id: string;
        end_time: Date;
        reserved_seats: number | null;
    }[]>;
    addRound(id: string, data: any): Promise<{
        id: string;
        status: string | null;
        created_at: Date | null;
        updated_at: Date | null;
        start_time: Date;
        ride_id: string;
        end_time: Date;
        reserved_seats: number | null;
    }>;
    create(data: any): import("@prisma/client").Prisma.Prisma__RideClient<{
        zone: {
            id: string;
            status: string | null;
            created_at: Date | null;
            name: string;
            updated_at: Date | null;
            description: string | null;
            image_url: string | null;
            price: import("@prisma/client/runtime/library").Decimal | null;
            open_time: string | null;
            close_time: string | null;
            model_url: string | null;
            color: string | null;
        };
    } & {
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, data: any): Promise<{
        zone: {
            id: string;
            status: string | null;
            created_at: Date | null;
            name: string;
            updated_at: Date | null;
            description: string | null;
            image_url: string | null;
            price: import("@prisma/client/runtime/library").Decimal | null;
            open_time: string | null;
            close_time: string | null;
            model_url: string | null;
            color: string | null;
        };
    } & {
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
    }>;
    remove(id: string): Promise<{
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
    }>;
}
