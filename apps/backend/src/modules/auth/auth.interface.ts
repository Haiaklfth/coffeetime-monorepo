import type { User, Role } from '../../generated/prisma/client';

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: Role;
}

export interface IAuthRepository {
  findByEmail(email: string): Promise<User | null>;
  createUser(data: CreateUserDTO): Promise<User>;
  saveResetToken(userId: string, token: string, expiry: Date): Promise<void>;
  resetPassword(email: string, token: string, password: string, now: Date): Promise<boolean>;
}
