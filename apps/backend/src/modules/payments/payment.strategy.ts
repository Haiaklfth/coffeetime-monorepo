import type { PaymentMethod } from '../../generated/prisma/client';
import type { IPaymentStrategy } from './payment.interface';
import { GatewayPaymentStrategy } from './strategies/gateway.strategy';
import { ManualTransferStrategy } from './strategies/manual.strategy';
import { AppError } from '../../core/errors/AppError';

export class PaymentStrategyFactory {
  private static strategies: Record<PaymentMethod, IPaymentStrategy> = {
    GATEWAY: new GatewayPaymentStrategy(),
    MANUAL_TRANSFER: new ManualTransferStrategy(),
  };

  static getStrategy(method: PaymentMethod): IPaymentStrategy {
    const strategy = this.strategies[method];
    if (!strategy) {
      throw new AppError('Metode pembayaran tidak didukung', 400);
    }
    return strategy;
  }
}