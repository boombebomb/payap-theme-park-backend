export declare class AdminService {
    getDashboardStats(): {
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
