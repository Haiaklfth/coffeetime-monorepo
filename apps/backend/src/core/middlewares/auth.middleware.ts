import type { Request, Response, NextFunction } from 'express';
import type { Role } from '../../generated/prisma/client';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError';

export interface AuthPayload {
  userId: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export const authenticate = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Token autentikasi tidak ditemukan', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    throw new AppError('Token tidak valid atau sudah kedaluwarsa', 401);
  }
};

export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new AppError('Akses ditolak: Anda tidak memiliki izin', 403);
    }
    next();
  };
};
