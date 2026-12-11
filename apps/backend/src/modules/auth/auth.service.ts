import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import type { CreateUserDTO, IAuthRepository } from './auth.interface';
import { AppError } from '../../core/errors/AppError';

export class AuthService {
  constructor(private readonly authRepository: IAuthRepository) {}

  async register(dto: CreateUserDTO) {
    const existingUser = await this.authRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new AppError('Email sudah terdaftar', 409);
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.authRepository.createUser({
      ...dto,
      password: hashedPassword,
    });

    const token = this.generateToken(user.id, user.role);
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  async login(email: string, password: string) {
    const user = await this.authRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Email atau password salah', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Email atau password salah', 401);
    }

    const token = this.generateToken(user.id, user.role);
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  async forgotPassword(email: string) {
    const user = await this.authRepository.findByEmail(email);
    if (!user) throw new AppError('Email tidak terdaftar', 404);
    const resetToken = randomBytes(32).toString('hex');
    await this.authRepository.saveResetToken(user.id, resetToken, new Date(Date.now() + 15 * 60 * 1000));
    return { resetToken };
  }

  async resetPassword(email: string, token: string, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const reset = await this.authRepository.resetPassword(email, token, hashedPassword, new Date());
    if (!reset) throw new AppError('Token reset tidak valid atau sudah kedaluwarsa', 400);
  }

  private generateToken(userId: string, role: string): string {
    return jwt.sign({ userId, role }, process.env.JWT_SECRET as string, {
      expiresIn: '1d',
    });
  }
}
