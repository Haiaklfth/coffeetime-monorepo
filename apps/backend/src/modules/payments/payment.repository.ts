import type { Payment } from '../../generated/prisma/client';
import type { IPaymentRepository } from './payment.interface';
import prisma from '../../config/database';

export class PaymentRepository implements IPaymentRepository {
  async findByOrderId(orderId: string): Promise<Payment | null> {
    return prisma.payment.findUnique({ where: { orderId } });
  }

  async findProofByIdOrOrderId(id: string): Promise<string | null> {
    const payment = await prisma.payment.findFirst({
      where: { OR: [{ id }, { orderId: id }] },
      select: { proofImageUrl: true },
    });
    return payment?.proofImageUrl ?? null;
  }

  async findOrderOwner(orderId: string): Promise<string | null> {
    const order = await prisma.order.findUnique({ where: { id: orderId }, select: { userId: true } });
    return order?.userId ?? null;
  }

  async findOrderStatus(orderId: string): Promise<string | null> {
    const order = await prisma.order.findUnique({ where: { id: orderId }, select: { status: true } });
    return order?.status ?? null;
  }

  async uploadProof(orderId: string, proofImageUrl: string): Promise<Payment> {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.update({
        where: { orderId },
        data: {
          proofImageUrl,
          status: 'WAITING_VERIFICATION',
          rejectionReason: null,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: 'PENDING_PAYMENT',
          notes: 'Bukti transfer diunggah oleh pelanggan, menunggu verifikasi admin',
        },
      });

      return payment;
    });
  }

  async verifyPayment(orderId: string): Promise<Payment> {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.update({
        where: { orderId },
        data: {
          status: 'VERIFIED',
          verifiedAt: new Date(),
          rejectionReason: null,
        },
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: 'PAID' },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: 'PAID',
          notes: 'Pembayaran telah diverifikasi',
        },
      });

      return payment;
    });
  }

  async rejectPayment(orderId: string, reason: string): Promise<Payment> {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.update({
        where: { orderId },
        data: {
          status: 'REJECTED',
          rejectionReason: reason,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: 'PENDING_PAYMENT',
          notes: `Bukti pembayaran ditolak: ${reason}`,
        },
      });

      return payment;
    });
  }
}
