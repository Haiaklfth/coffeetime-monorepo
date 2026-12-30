import { isValidShippingOptionCode } from './order.constants';
import type { OrderStatus, Role } from '../../generated/prisma/client';
import type { AssignShipmentDTO, CreateOrderDTO, IOrderRepository } from './order.interface';
import { AppError } from '../../core/errors/AppError';

export class OrderService {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async checkout(dto: CreateOrderDTO) {
    if (!dto.items || dto.items.length === 0) {
      throw new AppError('Keranjang pesanan tidak boleh kosong', 400);
    }
    if (!isValidShippingOptionCode(dto.shippingOptionCode)) {
      throw new AppError('Pilihan kurir pengiriman tidak valid', 400);
    }
    if (
      !['GATEWAY', 'MANUAL_TRANSFER'].includes(dto.paymentMethod) ||
      dto.items.some(
        (item) =>
          !isUuid(item.productId) ||
          !isUuid(item.variantId) ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0,
      )
    ) {
      throw new AppError('Metode pembayaran, varian gramasi, atau item pesanan tidak valid', 400);
    }
    return this.orderRepository.createOrderWithTransaction(dto);
  }

  async getMyOrders(userId: string) {
    return this.orderRepository.findByUserId(userId);
  }

  async getAllOrders() {
    return this.orderRepository.findAll();
  }

  async getOrderDetail(orderId: string, requesterId: string, role: Role) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new AppError('Pesanan tidak ditemukan', 404);
    if (role !== 'ADMIN' && order.userId !== requesterId) {
      throw new AppError('Akses ditolak untuk pesanan ini', 403);
    }
    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, notes?: string) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new AppError('Pesanan tidak ditemukan', 404);
    const allowed: Record<string, string[]> = {
      PENDING_PAYMENT: ['CANCELLED'], PAID: ['PROCESSING'],
      PROCESSING: ['READY_TO_SHIP'], READY_TO_SHIP: [],
      SHIPPING: [], COMPLETED: [], CANCELLED: [],
    };
    if (!allowed[order.status]?.includes(status)) throw new AppError(`Transisi ${order.status} ke ${status} tidak diizinkan`, 400);
    return this.orderRepository.updateStatus(orderId, status, notes);
  }

  async shipOrder(orderId: string, dto: AssignShipmentDTO) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new AppError('Pesanan tidak ditemukan', 404);
    if (order.status !== 'READY_TO_SHIP') throw new AppError('Pesanan harus berstatus READY_TO_SHIP sebelum dikirim', 400);
    return this.orderRepository.assignShipment(orderId, dto);
  }

  async confirmDelivery(orderId: string, userId: string) {
    if (!isUuid(orderId)) throw new AppError('ID pesanan tidak valid', 400);
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new AppError('Pesanan tidak ditemukan', 404);
    if (order.userId !== userId) {
      throw new AppError('Akses ditolak untuk pesanan ini', 403);
    }
    if (order.status !== 'SHIPPING') {
      throw new AppError('Pesanan belum dalam status pengiriman', 400);
    }
    return this.orderRepository.completeOrder(orderId);
  }
}

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
