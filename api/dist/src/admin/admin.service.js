"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
let AdminService = class AdminService {
    getDashboardStats() {
        return {
            todaySales: 15400,
            totalBookings: 124,
            visitorsToday: 85,
            monthlyRevenue: 345000
        };
    }
    getRecentBookings(limit) {
        return [
            { id: 'B-001', customerName: 'สมชาย รักดี', date: '2026-03-11', status: 'confirmed', total: 1500 },
            { id: 'B-002', customerName: 'มานี สีใส', date: '2026-03-11', status: 'pending', total: 800 },
            { id: 'B-003', customerName: 'ปิติ อารีรักษ์', date: '2026-03-11', status: 'confirmed', total: 3200 },
            { id: 'B-004', customerName: 'ชูใจ ใจดี', date: '2026-03-10', status: 'cancelled', total: 500 },
            { id: 'B-005', customerName: 'วีระ กล้าหาญ', date: '2026-03-10', status: 'confirmed', total: 1200 },
        ].slice(0, limit);
    }
    getAllBookings() {
        return [
            { id: 'B-001', customerName: 'สมชาย รักดี', date: '2026-03-11', status: 'confirmed', total: 1500 },
            { id: 'B-002', customerName: 'มานี สีใส', date: '2026-03-11', status: 'pending', total: 800 },
            { id: 'B-003', customerName: 'ปิติ อารีรักษ์', date: '2026-03-11', status: 'confirmed', total: 3200 },
            { id: 'B-004', customerName: 'ชูใจ ใจดี', date: '2026-03-10', status: 'cancelled', total: 500 },
            { id: 'B-005', customerName: 'วีระ กล้าหาญ', date: '2026-03-10', status: 'confirmed', total: 1200 },
        ];
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)()
], AdminService);
//# sourceMappingURL=admin.service.js.map