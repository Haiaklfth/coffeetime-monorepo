import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import multer from 'multer';

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran file maksimal 5MB'
        : 'File upload tidak valid',
    });
    return;
  }

  const prismaError = err as Error & { code?: string };
  const httpError = err as Error & { status?: number; statusCode?: number; type?: string };
  if (httpError.type === 'entity.parse.failed' || httpError.type === 'entity.too.large') {
    res.status(httpError.type === 'entity.too.large' ? 413 : 400).json({ success: false, message: 'Body permintaan tidak valid' });
    return;
  }
  if (prismaError.code === 'P2002') {
    res.status(409).json({ success: false, message: 'Data sudah terdaftar' });
    return;
  }
  if (prismaError.code === 'P2025') {
    res.status(404).json({ success: false, message: 'Data tidak ditemukan' });
    return;
  }
  if (prismaError.code === 'P2000' || prismaError.code === 'P2003' || prismaError.code === 'P2004' || prismaError.code === 'P2009' || prismaError.code === 'P2011' || prismaError.code === 'P2012' || prismaError.code === 'P2013' || prismaError.code === 'P2023' || prismaError.code === 'P2026') {
    res.status(400).json({ success: false, message: 'Data permintaan tidak valid' });
    return;
  }

  console.error('[Unexpected Error]:', err);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server internal',
  });
};
