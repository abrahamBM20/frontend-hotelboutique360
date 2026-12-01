import axiosInstance from './axiosInstance';

export interface DashboardMetrics {
  reservationsCreated: number;
  cancellations: number;
  checkIns: number;
  checkOuts: number;
  paymentsConfirmed: number;
}

export interface DashboardActivity {
  activityId: string;
  type: string;
  state: 'PENDING' | 'CONFIRMED';
  reservationId?: string;
  paymentId?: string;
  status?: string;
  occurredAt: string;
}

export interface AdminDashboard {
  date: string;
  asOf: string;
  metrics: DashboardMetrics;
  activities: DashboardActivity[];
  occupancy: {
    totalRooms: number;
    occupiedRooms: number;
    availableRooms: number;
    occupancyRate: number;
  };
}

export async function getAdminDashboard(): Promise<AdminDashboard> {
  const response = await axiosInstance.get<AdminDashboard>('/api/v1/admin/dashboard');
  return response.data;
}
