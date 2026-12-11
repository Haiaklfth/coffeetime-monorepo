import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AppError } from '../../core/errors/AppError';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password, phone } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      throw new AppError('Nama, email, dan password wajib diisi', 400);
    }
    if (password.length < 6) throw new AppError('Password minimal 6 karakter', 400);
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('Format email tidak valid', 400);

    const result = await this.authService.register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone,
      role: 'CUSTOMER',
    });

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: result,
    });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      throw new AppError('Email dan password wajib diisi', 400);
    }

    const result = await this.authService.login(email.trim().toLowerCase(), password);

    res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: result,
    });
  };

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body ?? {};
    if (typeof email !== 'string' || !email.trim()) throw new AppError('Email wajib diisi', 400);
    const data = await this.authService.forgotPassword(email.trim().toLowerCase());
    res.status(200).json({ success: true, message: 'Token reset password berhasil dibuat', data });
  };

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    const { email, token, newPassword } = req.body ?? {};
    if (typeof email !== 'string' || !email.trim() || typeof token !== 'string' || !token.trim()) {
      throw new AppError('Email dan token wajib diisi', 400);
    }
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      throw new AppError('Password baru minimal 6 karakter', 400);
    }
    await this.authService.resetPassword(email.trim().toLowerCase(), token.trim(), newPassword);
    res.status(200).json({ success: true, message: 'Password berhasil diubah' });
  };
}
