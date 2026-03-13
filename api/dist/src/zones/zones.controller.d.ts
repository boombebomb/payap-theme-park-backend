import { ZonesService } from './zones.service';
export declare class ZonesController {
    private readonly zonesService;
    constructor(zonesService: ZonesService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        rides: {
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
        }[];
    } & {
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
    })[]>;
    findOne(id: string): Promise<{
        rides: ({
            ride_rounds: {
                id: string;
                status: string | null;
                created_at: Date | null;
                updated_at: Date | null;
                ride_id: string;
                start_time: Date;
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
        })[];
    } & {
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
    }>;
    create(data: any): import("@prisma/client").Prisma.Prisma__ZoneClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, data: any): Promise<{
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
    }>;
    remove(id: string): Promise<{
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
    }>;
    toggleStatus(id: string): Promise<{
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
    }>;
}
