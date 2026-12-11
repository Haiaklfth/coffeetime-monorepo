import type { IPaymentStrategy, PaymentInitResult } from '../payment.interface';

export class ManualTransferStrategy implements IPaymentStrategy {
  async initiatePayment(_orderNumber: string, amount: number): Promise<PaymentInitResult> {
    return {
      method: 'MANUAL_TRANSFER',
      status: 'PENDING',
      amount,
    };
  }
}