import type { OrderStatus, PaymentMethod } from '../../generated/prisma/client';

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderDTO {
  userId: string;
  shippingAddress: string;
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