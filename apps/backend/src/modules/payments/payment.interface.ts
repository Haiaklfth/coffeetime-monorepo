import type { Payment, PaymentMethod, PaymentStatus } from '../../generated/prisma/client';

export interface PaymentInitResult {
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  gatewayUrl?: string;
  gatewayRef?: string;
}

export interface IPaymentStrategy {
  initiatePayment(orderNumber: string, amount: number): Promise<PaymentInitResult>;
}

export interface IPaymentRepository {
  findByOrderId(orderId: string): Promise<Payment | null>;
  findProofByIdOrOrderId(id: string): Promise<string | null>;
  findOrderOwner(orderId: string): Promise<string | null>;
  findOrderStatus(orderId: string): Promise<string | null>;
  uploadProof(orderId: string, proofImageUrl: string): Promise<Payment>;
  verifyPayment(orderId: string): Promise<Payment>;
  rejectPayment(orderId: string, reason: string): Promise<Payment>;
}
