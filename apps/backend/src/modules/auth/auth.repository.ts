import type { User } from '../../generated/prisma/client';
import type { CreateUserDTO, IAuthRepository } from './auth.interface';
import prisma from '../../config/database';

export class AuthRepository implements IAuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async createUser(data: CreateUserDTO): Promise<User> {
    return prisma.user.create({ data });
  }

  async saveResetToken(userId: string, token: string, expiry: Date): Promise<void> {
    await prisma.user.update({ where: { id: userId }, data: { resetToken: token, resetTokenExpiry: expiry } });
  }

  async resetPassword(email: string, token: string, password: string, now: Date): Promise<boolean> {
    const result = await prisma.user.updateMany({
      where: { email, resetToken: token, resetTokenExpiry: { gt: now } },
      data: { password, resetToken: null, resetTokenExpiry: null },
    });
    return result.count === 1;
  }
}
