import bcrypt from 'bcryptjs';
import { AppError } from '../../core/errors/AppError';
import type { IAdminRepository, UpdateStoreSettingDTO } from './admin.interface';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export class AdminService {
  constructor(private readonly adminRepository: IAdminRepository) {}

  async listCustomers(search?: string) {
    return this.adminRepository.getCustomers(search);
  }

  async getSettings() {
    return this.adminRepository.getStoreSettings();
  }

  async updateSettings(dto: UpdateStoreSettingDTO) {
    if (dto.storeName !== undefined) {
      if (typeof dto.storeName !== 'string' || !dto.storeName.trim()) {
        throw new AppError('Nama toko wajib diisi', 400);
      }
    }

    if (
      dto.storeEmail !== undefined &&
      dto.storeEmail !== null &&
      dto.storeEmail !== '' &&
      !EMAIL_REGEX.test(dto.storeEmail)
    ) {
      throw new AppError('Format email toko tidak valid', 400);
    }

    return this.adminRepository.updateStoreSettings({
      ...(dto.storeName !== undefined ? { storeName: dto.storeName.trim() } : {}),
      ...(dto.storeEmail !== undefined
        ? { storeEmail: dto.storeEmail?.trim() || null }
        : {}),
      ...(dto.storePhone !== undefined
        ? { storePhone: dto.storePhone?.trim() || null }
        : {}),
      ...(dto.storeAddress !== undefined
        ? { storeAddress: dto.storeAddress?.trim() || null }
        : {}),
      ...(dto.notifyNewOrder !== undefined
        ? { notifyNewOrder: dto.notifyNewOrder }
        : {}),
      ...(dto.notifyLowStock !== undefined
        ? { notifyLowStock: dto.notifyLowStock }
        : {}),
      ...(dto.notifyWeeklyReport !== undefined
        ? { notifyWeeklyReport: dto.notifyWeeklyReport }
        : {}),
    });
  }

  async changeAdminPassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) {
    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new AppError(
        'Password lama, password baru, dan konfirmasi password wajib diisi',
        400,
      );
    }
    if (newPassword.length < 8) {
      throw new AppError('Password baru minimal 8 karakter', 400);
    }
    if (newPassword !== confirmPassword) {
      throw new AppError('Konfirmasi password baru tidak cocok', 400);
    }
    if (currentPassword === newPassword) {
      throw new AppError('Password baru harus berbeda dari password lama', 400);
    }

    const admin = await this.adminRepository.findAdminAuthById(userId);
    if (!admin || admin.role !== 'ADMIN') {
      throw new AppError('Akun admin tidak ditemukan', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      throw new AppError('Password lama tidak sesuai', 400);
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.adminRepository.updateUserPassword(userId, hashed);
  }
}
