import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService {
  getDashboardStats() {
    return {
        todaySales: 15400,
        totalBookings: 124,
        visitorsToday: 85,
        monthlyRevenue: 345000
    };
  }

  getRecentBookings(limit: number) {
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
}
