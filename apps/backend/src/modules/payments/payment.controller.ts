import type { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import { AppError } from '../../core/errors/AppError';
import type { AuthRequest } from '../../core/middlewares/auth.middleware';
import fs from 'node:fs';
import path from 'node:path';
import { backendDirectory, uploadDirectory } from '../../middlewares/upload.middleware';

export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  uploadProof = async (req: AuthRequest, res: Response): Promise<void> => {
    const { proofImageUrl } = req.body ?? {};
    if (typeof proofImageUrl !== 'string' || !proofImageUrl.trim()) throw new AppError('URL bukti transfer wajib diisi', 400);

    const payment = await this.paymentService.submitManualProof(
      req.params.orderId as string,
      req.user!.userId,
      proofImageUrl
    );
    res.status(200).json({ success: true, message: 'Bukti pembayaran berhasil dikirim', data: payment });
  };

  uploadProofFile = async (req: AuthRequest, res: Response): Promise<void> => {
    const fields = req.files as Record<string, Express.Multer.File[]> | undefined;
    const file = fields?.proof?.[0] ?? fields?.proofImage?.[0] ?? fields?.image?.[0];
    if (!file) throw new AppError('File bukti pembayaran wajib diunggah', 400);

    const relativeFilePath = path.posix.join('uploads', file.filename);
    try {
      const payment = await this.paymentService.submitManualProof(
        req.params.orderId as string,
        req.user!.userId,
        relativeFilePath,
      );
      res.status(200).json({ success: true, message: 'Bukti pembayaran berhasil diunggah', data: payment });
    } catch (error) {
      await fs.promises.unlink(file.path).catch(() => undefined);
      throw error;
    }
  };

  getProof = async (req: Request, res: Response): Promise<void> => {
    const proofLocation = await this.paymentService.getProofLocation(req.params.id as string);
    if (/^https?:\/\//i.test(proofLocation)) {
      res.redirect(proofLocation);
      return;
    }

    const normalizedProofLocation = proofLocation.replace(/\\/g, '/');
    if (!normalizedProofLocation.startsWith('uploads/')) throw new AppError('Path bukti pembayaran tidak valid', 400);
    const absolutePath = path.resolve(backendDirectory, normalizedProofLocation);
    const relativeToUploads = path.relative(uploadDirectory, absolutePath);
    if (!relativeToUploads || relativeToUploads === '..' || relativeToUploads.startsWith(`..${path.sep}`) || path.isAbsolute(relativeToUploads)) {
      throw new AppError('Path bukti pembayaran tidak valid', 400);
    }
    if (!fs.existsSync(absolutePath)) throw new AppError('File bukti pembayaran tidak ditemukan', 404);

    const realPath = fs.realpathSync(absolutePath);
    const realRelativePath = path.relative(uploadDirectory, realPath);
    if (realRelativePath === '..' || realRelativePath.startsWith(`..${path.sep}`) || path.isAbsolute(realRelativePath)) {
      throw new AppError('Path bukti pembayaran tidak valid', 400);
    }
    res.sendFile(realPath);
  };

  gatewayCallback = async (req: AuthRequest, res: Response): Promise<void> => {
    const payment = await this.paymentService.confirmGatewayPayment(req.params.orderId as string, req.user!.userId);
    res.status(200).json({ success: true, message: 'Pembayaran gateway berhasil dikonfirmasi', data: payment });
  };

  verifyManual = async (req: Request, res: Response): Promise<void> => {
    const { action, rejectionReason } = req.body ?? {};
    if (action !== 'APPROVE' && action !== 'REJECT') {
      throw new AppError('Action harus berupa APPROVE atau REJECT', 400);
    }

    const payment = await this.paymentService.reviewManualPayment(
      req.params.orderId as string,
      action,
      rejectionReason
    );
    res.status(200).json({
      success: true,
      message: action === 'APPROVE' ? 'Pembayaran disetujui' : 'Pembayaran ditolak',
      data: payment,
    });
  };
}
