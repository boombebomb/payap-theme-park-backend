import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<{
        id: any;
        name: any;
        email: any;
        phone: any;
        role: any;
        status: any;
        createdAt: any;
    }[]>;
    findOne(id: string): Promise<({
        id: string;
        email: string;
        encrypted_password: string;
        role: string | null;
        status: string | null;
        created_at: Date | null;
        last_sign_in_at: Date | null;
    } & {
        profile: import("@prisma/client").Profile | null;
    }) | null>;
    create(data: any): Promise<{
        id: string;
        email: string;
        encrypted_password: string;
        role: string | null;
        status: string | null;
        created_at: Date | null;
        last_sign_in_at: Date | null;
    } & {
        profile: import("@prisma/client").Profile;
    }>;
    update(id: string, data: any): Promise<{
        id: string;
        name: string;
        email: string;
        phone: any;
        role: string | null;
        status: any;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    toggleStatus(id: string): Promise<{
        id: any;
        status: any;
    }>;
    getProfile(req: any): Promise<({
        id: string;
        email: string;
        encrypted_password: string;
        role: string | null;
        status: string | null;
        created_at: Date | null;
        last_sign_in_at: Date | null;
    } & {
        profile: import("@prisma/client").Profile | null;
    }) | null>;
    updateProfile(req: any, data: any): Promise<{
        id: string;
        name: string;
        email: string;
        phone: any;
        role: string | null;
        status: any;
    }>;
}
