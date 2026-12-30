import type { StoreSetting } from '../../generated/prisma/client';
import prisma from '../../config/database';
import type {
  CustomersListResult,
  IAdminRepository,
  UpdateStoreSettingDTO,
} from './admin.interface';

const DEFAULT_SETTING_ID = 'default';

export class AdminRepository implements IAdminRepository {
  async getCustomers(search?: string): Promise<CustomersListResult> {
    const trimmed = search?.trim();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [allCustomers, filteredCustomers] = await Promise.all([
      prisma.user.findMany({
        where: { role: 'CUSTOMER' },
        select: {
          id: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
      }),
      prisma.user.findMany({
        where: {
          role: 'CUSTOMER',
          ...(trimmed
            ? {
                OR: [
                  { name: { contains: trimmed, mode: 'insensitive' } },
                  { email: { contains: trimmed, mode: 'insensitive' } },
                  { phone: { contains: trimmed, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
          orders: {
            select: {
              totalAmount: true,
              status: true,
            },
          },
        },
      }),
    ]);

    const customers = filteredCustomers.map((user) => {
      const orderCount = user.orders.length;
      const totalSpent = user.orders
        .filter((o) => o.status !== 'CANCELLED')
        .reduce((sum, o) => sum + o.totalAmount, 0);

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        orderCount,
        totalSpent,
        createdAt: user.createdAt,
      };
    });

    const totalCustomers = allCustomers.length;
    const newLast7Days = allCustomers.filter(
      (c) => c.createdAt >= sevenDaysAgo,
    ).length;
    const activeCustomers = allCustomers.filter(
      (c) => c._count.orders > 0,
    ).length;

    return {
      customers,
      stats: {
        totalCustomers,
        newLast7Days,
        activeCustomers,
      },
    };
  }

  async getStoreSettings(): Promise<StoreSetting> {
    return prisma.storeSetting.upsert({
      where: { id: DEFAULT_SETTING_ID },
      update: {},
      create: {
        id: DEFAULT_SETTING_ID,
        storeName: 'CoffeeTime',
        notifyNewOrder: true,
        notifyLowStock: true,
        notifyWeeklyReport: false,
      },
    });
  }

  async updateStoreSettings(data: UpdateStoreSettingDTO): Promise<StoreSetting> {
    return prisma.storeSetting.upsert({
      where: { id: DEFAULT_SETTING_ID },
      update: {
        ...(data.storeName !== undefined ? { storeName: data.storeName } : {}),
        ...(data.storeEmail !== undefined ? { storeEmail: data.storeEmail } : {}),
        ...(data.storePhone !== undefined ? { storePhone: data.storePhone } : {}),
        ...(data.storeAddress !== undefined ? { storeAddress: data.storeAddress } : {}),
        ...(data.notifyNewOrder !== undefined
          ? { notifyNewOrder: data.notifyNewOrder }
          : {}),
        ...(data.notifyLowStock !== undefined
          ? { notifyLowStock: data.notifyLowStock }
          : {}),
        ...(data.notifyWeeklyReport !== undefined
          ? { notifyWeeklyReport: data.notifyWeeklyReport }
          : {}),
      },
      create: {
        id: DEFAULT_SETTING_ID,
        storeName: data.storeName ?? 'CoffeeTime',
        storeEmail: data.storeEmail ?? null,
        storePhone: data.storePhone ?? null,
        storeAddress: data.storeAddress ?? null,
        notifyNewOrder: data.notifyNewOrder ?? true,
        notifyLowStock: data.notifyLowStock ?? true,
        notifyWeeklyReport: data.notifyWeeklyReport ?? false,
      },
    });
  }

  async findAdminAuthById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true, role: true },
    });
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }
}
