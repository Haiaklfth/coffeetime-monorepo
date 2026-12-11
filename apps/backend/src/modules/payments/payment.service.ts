import type { IPaymentRepository } from './payment.interface';
import { AppError } from '../../core/errors/AppError';

export class PaymentService {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  async submitManualProof(orderId: string, userId: string, proofImageUrl: string) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    await this.assertOwner(orderId, userId);
    const payment = await this.paymentRepository.findByOrderId(orderId);
    if (!payment) throw new AppError('Data pembayaran tidak ditemukan', 404);
    if (payment.method !== 'MANUAL_TRANSFER') {
      throw new AppError('Pesanan ini menggunakan Payment Gateway, bukan transfer manual', 400);
    }
    if (payment.status === 'VERIFIED') {
      throw new AppError('Pembayaran sudah diverifikasi sebelumnya', 400);
    }
    if (!['PENDING', 'REJECTED'].includes(payment.status)) throw new AppError('Status pembayaran tidak dapat menerima bukti baru', 400);
    if (await this.paymentRepository.findOrderStatus(orderId) !== 'PENDING_PAYMENT') throw new AppError('Pesanan tidak lagi menunggu pembayaran', 400);
    return this.paymentRepository.uploadProof(orderId, proofImageUrl);
  }

  async getProofLocation(paymentIdOrOrderId: string): Promise<string> {
    const proofLocation = await this.paymentRepository.findProofByIdOrOrderId(paymentIdOrOrderId);
    if (!proofLocation) throw new AppError('Bukti pembayaran tidak ditemukan', 404);
    return proofLocation;
  }

  async confirmGatewayPayment(orderId: string, userId: string) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    await this.assertOwner(orderId, userId);
    const payment = await this.paymentRepository.findByOrderId(orderId);
    if (!payment) throw new AppError('Data pembayaran tidak ditemukan', 404);
    if (payment.method !== 'GATEWAY') {
      throw new AppError('Pesanan ini bukan menggunakan Payment Gateway', 400);
    }
    if (payment.status !== 'PENDING') throw new AppError('Status pembayaran gateway tidak valid', 400);
    if (await this.paymentRepository.findOrderStatus(orderId) !== 'PENDING_PAYMENT') throw new AppError('Pesanan tidak lagi menunggu pembayaran', 400);
    return this.paymentRepository.verifyPayment(orderId);
  }

  async reviewManualPayment(orderId: string, action: 'APPROVE' | 'REJECT', rejectionReason?: string) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    const payment = await this.paymentRepository.findByOrderId(orderId);
    if (!payment) throw new AppError('Data pembayaran tidak ditemukan', 404);
    if (payment.method !== 'MANUAL_TRANSFER') throw new AppError('Pembayaran ini bukan transfer manual', 400);
    if (payment.status !== 'WAITING_VERIFICATION') {
      throw new AppError('Status pembayaran tidak dalam antrean verifikasi', 400);
    }
    if (await this.paymentRepository.findOrderStatus(orderId) !== 'PENDING_PAYMENT') throw new AppError('Pesanan tidak lagi menunggu pembayaran', 400);

    if (action === 'APPROVE') {
      return this.paymentRepository.verifyPayment(orderId);
    }

    if (!rejectionReason) {
      throw new AppError('Alasan penolakan wajib diisi', 400);
    }
    return this.paymentRepository.rejectPayment(orderId, rejectionReason);
  }

  private async assertOwner(orderId: string, userId: string) {
    const ownerId = await this.paymentRepository.findOrderOwner(orderId);
    if (!ownerId) throw new AppError('Pesanan tidak ditemukan', 404);
    if (ownerId !== userId) throw new AppError('Akses ditolak untuk pesanan ini', 403);
  }
}

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
