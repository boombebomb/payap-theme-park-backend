import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, Profile } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    /**
     * List all users with profiles
     */
    async findAll() {
        const users = await this.prisma.user.findMany({
            include: { profile: true },
            orderBy: { created_at: 'desc' },
        });

        return users.map((u: any) => ({
            id: u.id,
            name: u.profile?.first_name
                ? `${u.profile.first_name} ${u.profile.last_name || ''}`.trim()
                : u.email.split('@')[0],
            email: u.email,
            phone: u.profile?.phone_number || null,
            role: u.role,
            status: u.status || 'active',
            createdAt: u.created_at,
        }));
    }

    /**
     * Create a new user with profile
     */
    async create(userData: any): Promise<User & { profile: Profile }> {
        const existing = await this.prisma.user.findUnique({ where: { email: userData.email } });
        if (existing) {
            throw new ConflictException('Email already exists');
        }

        const pwd = userData.passwordHash || userData.password || '';
        const encryptedPassword = pwd ? await bcrypt.hash(pwd, 10) : '';

        // Parse name into firstName/lastName if provided
        let firstName = userData.firstName || userData.name || null;
        let lastName = userData.lastName || null;
        if (userData.name && !userData.firstName) {
            const parts = userData.name.split(' ');
            firstName = parts[0];
            lastName = parts.slice(1).join(' ') || null;
        }

        try {
            const user = await this.prisma.user.create({
                data: {
                    email: userData.email,
                    encrypted_password: encryptedPassword,
                    role: userData.role || 'member',
                    profile: {
                        create: {
                            first_name: firstName,
                            last_name: lastName,
                            phone_number: userData.phone || null,
                        }
                    }
                } as any,
                include: {
                    profile: true
                }
            });
            return user as User & { profile: Profile };
        } catch (error) {
            throw new ConflictException('Failed to create user account');
        }
    }

    /**
     * Update user and profile
     */
    async update(id: string, data: any) {
        const user = await this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
        if (!user) throw new NotFoundException('User not found');

        // Parse name
        let firstName = data.firstName || data.name || undefined;
        let lastName = data.lastName || undefined;
        if (data.name && !data.firstName) {
            const parts = data.name.split(' ');
            firstName = parts[0];
            lastName = parts.slice(1).join(' ') || undefined;
        }

        // Update user role if changed
        const updatedUser = await this.prisma.user.update({
            where: { id },
            data: {
                ...(data.email && { email: data.email }),
                ...(data.role && { role: data.role }),
            } as any,
            include: { profile: true },
        });

        // Update profile
        if (user.profile) {
            await this.prisma.profile.update({
                where: { id: user.profile.id },
                data: {
                    ...(firstName !== undefined && { first_name: firstName }),
                    ...(lastName !== undefined && { last_name: lastName }),
                    ...(data.phone !== undefined && { phone_number: data.phone }),
                },
            });
        }

        return {
            id: updatedUser.id,
            name: firstName ? `${firstName} ${lastName || ''}`.trim() : updatedUser.email.split('@')[0],
            email: updatedUser.email,
            phone: data.phone || (user as any).profile?.phone_number || null,
            role: updatedUser.role,
            status: (updatedUser as any).status || 'active',
        };
    }

    /**
     * Delete user and profile
     */
    async remove(id: string) {
        const user = await this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
        if (!user) throw new NotFoundException('User not found');

        // Delete profile first (foreign key)
        if (user.profile) {
            await this.prisma.profile.delete({ where: { id: user.profile.id } });
        }

        await this.prisma.user.delete({ where: { id } });
        return { success: true, message: 'User deleted' };
    }

    /**
     * Toggle user active/suspended status
     */
    async toggleStatus(id: string) {
        const user = await this.prisma.user.findUnique({ where: { id } }) as any;
        if (!user) throw new NotFoundException('User not found');

        const newStatus = user.status === 'suspended' ? 'active' : 'suspended';
        const updated = await this.prisma.user.update({
            where: { id },
            data: { status: newStatus } as any,
        }) as any;

        return { id: updated.id, status: updated.status };
    }

    async findOneByEmail(email: string): Promise<User & { profile: Profile | null } | null> {
        return this.prisma.user.findUnique({
            where: { email },
            include: { profile: true },
        });
    }

    async findById(id: string): Promise<Profile | null> {
        return this.prisma.profile.findUnique({ where: { id } });
    }

    async findUserById(id: string): Promise<User & { profile: Profile | null } | null> {
        return this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
    }
}
