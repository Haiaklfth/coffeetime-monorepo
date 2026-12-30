import type { OrderStatus, PaymentMethod } from '../../generated/prisma/client';
import type { ShippingOptionCode } from './order.constants';

export interface CreateOrderItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CreateOrderDTO {
  userId: string;
  recipientName?: string;
  recipientPhone?: string;
  shippingAddress: string;
  shippingOptionCode: ShippingOptionCode;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: CreateOrderItemInput[];
}

export interface AssignShipmentDTO {
  courierName: string;
  courierPhone?: string;
  notes?: string;
}

export interface IOrderRepository {
  createOrderWithTransaction(dto: CreateOrderDTO): Promise<unknown>;
  findByUserId(userId: string): Promise<unknown[]>;
  findAll(): Promise<unknown[]>;
  findById(id: string): Promise<any | null>;
  updateStatus(id: string, status: OrderStatus, notes?: string): Promise<unknown>;
  assignShipment(orderId: string, data: AssignShipmentDTO): Promise<unknown>;
  completeOrder(orderId: string): Promise<unknown>;
}