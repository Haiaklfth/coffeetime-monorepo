import type { StoreSetting } from '../../generated/prisma/client';

export interface CustomerSummaryItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  orderCount: number;
  totalSpent: number;
  createdAt: Date;
}

export interface CustomersListResult {
  customers: CustomerSummaryItem[];
  stats: {
    totalCustomers: number;
    newLast7Days: number;
    activeCustomers: number;
  };
}

export interface UpdateStoreSettingDTO {
  storeName?: string;
  storeEmail?: string | null;
  storePhone?: string | null;
  storeAddress?: string | null;
  notifyNewOrder?: boolean;
  notifyLowStock?: boolean;
  notifyWeeklyReport?: boolean;
}

export interface IAdminRepository {
  getCustomers(search?: string): Promise<CustomersListResult>;
  getStoreSettings(): Promise<StoreSetting>;
  updateStoreSettings(data: UpdateStoreSettingDTO): Promise<StoreSetting>;
  findAdminAuthById(userId: string): Promise<{ id: string; password: string; role: string } | null>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<void>;
}
