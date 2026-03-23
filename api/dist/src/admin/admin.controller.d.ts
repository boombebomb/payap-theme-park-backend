import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getStats(): {
        todaySales: number;
        totalBookings: number;
        visitorsToday: number;
        monthlyRevenue: number;
    };
    getRecentBookings(limit: number): {
        id: string;
        customerName: string;
        date: string;
        status: string;
        total: number;
    }[];
    getAllBookings(): {
        id: string;
        customerName: string;
        date: string;
        status: string;
        total: number;
    }[];
}
