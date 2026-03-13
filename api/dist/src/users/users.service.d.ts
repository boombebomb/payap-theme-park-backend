import { PrismaService } from '../prisma/prisma.service';
import { User, Profile } from '@prisma/client';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: any;
        name: any;
        email: any;
        phone: any;
        role: any;
        status: any;
        createdAt: any;
    }[]>;
    create(userData: any): Promise<User & {
        profile: Profile;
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
    findOneByEmail(email: string): Promise<User & {
        profile: Profile | null;
    } | null>;
    findById(id: string): Promise<Profile | null>;
    findUserById(id: string): Promise<User & {
        profile: Profile | null;
    } | null>;
}
