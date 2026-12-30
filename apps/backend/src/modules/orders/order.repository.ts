import type { OrderStatus } from '../../generated/prisma/client';
import { SHIPPING_OPTIONS } from './order.constants';
import type { AssignShipmentDTO, CreateOrderDTO, IOrderRepository } from './order.interface';
import { PaymentStrategyFactory } from '../payments/payment.strategy';
import { AppError } from '../../core/errors/AppError';
import prisma from '../../config/database';

export class OrderRepository implements IOrderRepository {
  async createOrderWithTransaction(dto: CreateOrderDTO) {
    return prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const preparedItems: {
        productId: string;
        variantId: string;
        weightGram: number;
        quantity: number;
        unitPrice: number;
        subtotal: number;
      }[] = [];

      for (const item of dto.items) {
        if (item.quantity <= 0) {
          throw new AppError('Jumlah item minimal 1', 400);
        }

        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true },
        });
        if (!variant || variant.productId !== item.productId) {
          throw new AppError('Varian gramasi produk tidak ditemukan', 404);
        }
        if (!variant.product.isActive || !variant.isActive) {
          throw new AppError(
            `Varian ${variant.product.name} (${variant.weightGram}g) sedang tidak aktif`,
            400,
          );
        }
        if (variant.stock < item.quantity) {
          throw new AppError(
            `Stok ${variant.product.name} (${variant.weightGram}g) tidak mencukupi (tersisa ${variant.stock})`,
            400,
          );
        }

        const stockUpdate = await tx.productVariant.updateMany({
          where: {
            id: variant.id,
            stock: { gte: item.quantity },
            isActive: true,
          },
          data: { stock: { decrement: item.quantity } },
        });
        if (stockUpdate.count !== 1) {
          throw new AppError(
            `Stok ${variant.product.name} (${variant.weightGram}g) tidak mencukupi`,
            400,
          );
        }

        const subtotal = variant.price * item.quantity;
        totalAmount += subtotal;
        preparedItems.push({
          productId: variant.productId,
          variantId: variant.id,
          weightGram: variant.weightGram,
          quantity: item.quantity,
          unitPrice: variant.price,
          subtotal,
        });
      }

      const shippingOption = SHIPPING_OPTIONS[dto.shippingOptionCode];
      if (!shippingOption) {
        throw new AppError('Pilihan kurir pengiriman tidak valid', 400);
      }

      const shippingCost = shippingOption.cost;
      const grandTotal = totalAmount + shippingCost;
      const orderNumber = `CT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const strategy = PaymentStrategyFactory.getStrategy(dto.paymentMethod);
      const paymentInit = await strategy.initiatePayment(orderNumber, grandTotal);

      return tx.order.create({
        data: {
          orderNumber,
          userId: dto.userId,
          totalAmount: grandTotal,
          shippingCost,
          shippingCourier: shippingOption.courier,
          shippingService: shippingOption.service,
          recipientName: dto.recipientName,
          recipientPhone: dto.recipientPhone,
          shippingAddress: dto.shippingAddress,
          notes: dto.notes,
          status: 'PENDING_PAYMENT',
          items: { create: preparedItems },
          payment: {
            create: {
              method: paymentInit.method,
              status: paymentInit.status,
              amount: paymentInit.amount,
              gatewayUrl: paymentInit.gatewayUrl,
              gatewayRef: paymentInit.gatewayRef,
            },
          },
          statusHistories: {
            create: {
              status: 'PENDING_PAYMENT',
              notes: 'Pesanan berhasil dibuat, menunggu pembayaran',
            },
          },
        },
        include: {
          items: { include: { product: true, variant: true } },
          payment: true,
          statusHistories: true,
        },
      });
    });
  }

  async findByUserId(userId: string) {
    return prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { product: true, variant: true } },
        payment: true,
        shipment: true,
      },
    });
  }

  async findAll() {
    return prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: true, variant: true } },
        payment: true,
        shipment: true,
      },
    });
  }

  async findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: true, variant: true } },
        payment: true,
        shipment: true,
        statusHistories: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  async updateStatus(id: string, status: OrderStatus, notes?: string) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id }, select: { status: true } });
      if (!current) throw new AppError('Pesanan tidak ditemukan', 404);
      const allowed: Record<string, string[]> = {
        PENDING_PAYMENT: ['CANCELLED'], PAID: ['PROCESSING'],
        PROCESSING: ['READY_TO_SHIP'], READY_TO_SHIP: [],
        SHIPPING: [], COMPLETED: [], CANCELLED: [],
      };
      if (!allowed[current.status]?.includes(status)) throw new AppError(`Transisi ${current.status} ke ${status} tidak diizinkan`, 400);
      const changed = await tx.order.updateMany({ where: { id, status: current.status }, data: { status } });
      if (changed.count !== 1) throw new AppError('Status pesanan berubah, silakan coba kembali', 409);
      if (status === 'CANCELLED') {
        const items = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status,
          notes: notes || `Status pesanan diubah menjadi ${status}`,
        },
      });

      return tx.order.findUniqueOrThrow({ where: { id } });
    });
  }

  async assignShipment(orderId: string, data: AssignShipmentDTO) {
    return prisma.$transaction(async (tx) => {
      const shipment = await tx.shipment.upsert({
        where: { orderId },
        update: {
          courierName: data.courierName,
          courierPhone: data.courierPhone,
          notes: data.notes,
          shippedAt: new Date(),
        },
        create: {
          orderId,
          courierName: data.courierName,
          courierPhone: data.courierPhone,
          notes: data.notes,
        },
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: 'SHIPPING' },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: 'SHIPPING',
          notes: `Pesanan dikirim oleh kurir ${data.courierName}`,
        },
      });

      return shipment;
    });
  }

  async completeOrder(orderId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.shipment.updateMany({
        where: { orderId },
        data: { deliveredAt: new Date() },
      });

      const order = await tx.order.update({
        where: { id: orderId },
        data: { status: 'COMPLETED' },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: 'COMPLETED',
          notes: 'Pesanan dikonfirmasi diterima oleh pelanggan',
        },
      });

      return order;
    });
  }
}
