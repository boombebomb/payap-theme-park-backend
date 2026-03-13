"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        const users = await this.prisma.user.findMany({
            include: { profile: true },
            orderBy: { created_at: 'desc' },
        });
        return users.map((u) => ({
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
    async create(userData) {
        const existing = await this.prisma.user.findUnique({ where: { email: userData.email } });
        if (existing) {
            throw new common_1.ConflictException('Email already exists');
        }
        const pwd = userData.passwordHash || userData.password || '';
        const encryptedPassword = pwd ? await bcrypt.hash(pwd, 10) : '';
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
                },
                include: {
                    profile: true
                }
            });
            return user;
        }
        catch (error) {
            throw new common_1.ConflictException('Failed to create user account');
        }
    }
    async update(id, data) {
        const user = await this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        let firstName = data.firstName || data.name || undefined;
        let lastName = data.lastName || undefined;
        if (data.name && !data.firstName) {
            const parts = data.name.split(' ');
            firstName = parts[0];
            lastName = parts.slice(1).join(' ') || undefined;
        }
        const updatedUser = await this.prisma.user.update({
            where: { id },
            data: {
                ...(data.email && { email: data.email }),
                ...(data.role && { role: data.role }),
            },
            include: { profile: true },
        });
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
            phone: data.phone || user.profile?.phone_number || null,
            role: updatedUser.role,
            status: updatedUser.status || 'active',
        };
    }
    async remove(id) {
        const user = await this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        if (user.profile) {
            await this.prisma.profile.delete({ where: { id: user.profile.id } });
        }
        await this.prisma.user.delete({ where: { id } });
        return { success: true, message: 'User deleted' };
    }
    async toggleStatus(id) {
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const newStatus = user.status === 'suspended' ? 'active' : 'suspended';
        const updated = await this.prisma.user.update({
            where: { id },
            data: { status: newStatus },
        });
        return { id: updated.id, status: updated.status };
    }
    async findOneByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email },
            include: { profile: true },
        });
    }
    async findById(id) {
        return this.prisma.profile.findUnique({ where: { id } });
    }
    async findUserById(id) {
        return this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map