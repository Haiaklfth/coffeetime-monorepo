import type { IPaymentStrategy, PaymentInitResult } from '../payment.interface';

export class GatewayPaymentStrategy implements IPaymentStrategy {
  async initiatePayment(orderNumber: string, amount: number): Promise<PaymentInitResult> {
    const gatewayRef = `GW-${orderNumber}-${Date.now()}`;
    const gatewayUrl = `https://sandbox.coffeetime-pay.local/checkout/${gatewayRef}`;
    return {
      method: 'GATEWAY',
      status: 'PENDING',
      amount,
      gatewayUrl,
      gatewayRef,
    };
  }
}