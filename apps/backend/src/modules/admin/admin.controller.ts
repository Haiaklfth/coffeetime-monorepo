import type { Request, Response } from 'express';
import { AppError } from '../../core/errors/AppError';
import type { AuthRequest } from '../../core/middlewares/auth.middleware';
import { AdminService } from './admin.service';

export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  getCustomers = async (req: Request, res: Response): Promise<void> => {
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    const data = await this.adminService.listCustomers(search);
    res.status(200).json({ success: true, data });
  };

  getSettings = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.adminService.getSettings();
    res.status(200).json({ success: true, data });
  };

  updateSettings = async (req: Request, res: Response): Promise<void> => {
    const {
      storeName,
      storeEmail,
      storePhone,
      storeAddress,
      notifyNewOrder,
      notifyLowStock,
      notifyWeeklyReport,
    } = req.body ?? {};

    if (
      notifyNewOrder !== undefined &&
      typeof notifyNewOrder !== 'boolean'
    ) {
      throw new AppError('Nilai notifikasi pesanan baru tidak valid', 400);
    }
    if (
      notifyLowStock !== undefined &&
      typeof notifyLowStock !== 'boolean'
    ) {
      throw new AppError('Nilai notifikasi stok menipis tidak valid', 400);
    }
    if (
      notifyWeeklyReport !== undefined &&
      typeof notifyWeeklyReport !== 'boolean'
    ) {
      throw new AppError('Nilai notifikasi ringkasan mingguan tidak valid', 400);
    }

    const data = await this.adminService.updateSettings({
      storeName,
      storeEmail,
      storePhone,
      storeAddress,
      notifyNewOrder,
      notifyLowStock,
      notifyWeeklyReport,
    });

    res.status(200).json({
      success: true,
      message: 'Pengaturan toko berhasil disimpan',
      data,
    });
  };

  changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
    const { currentPassword, newPassword, confirmPassword } = req.body ?? {};
    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      throw new AppError(
        'Password lama, password baru, dan konfirmasi password wajib berupa teks',
        400,
      );
    }

    await this.adminService.changeAdminPassword(
      req.user!.userId,
      currentPassword,
      newPassword,
      confirmPassword,
    );

    res.status(200).json({
      success: true,
      message: 'Password admin berhasil diperbarui',
    });
  };
}
