import type { Response } from 'express';
import type { AuthRequest } from '../../core/middlewares/auth.middleware';
import { OrderService } from './order.service';
import { AppError } from '../../core/errors/AppError';

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  checkout = async (req: AuthRequest, res: Response): Promise<void> => {
    const { shippingAddress, notes, paymentMethod, items } = req.body ?? {};
    if (!shippingAddress || !paymentMethod || !items) {
      throw new AppError('Alamat pengiriman, metode pembayaran, dan item pesanan wajib diisi', 400);
    }
    if (typeof shippingAddress !== 'string' || !shippingAddress.trim()) throw new AppError('Alamat pengiriman tidak valid', 400);
    if (!['GATEWAY', 'MANUAL_TRANSFER'].includes(paymentMethod)) throw new AppError('Metode pembayaran tidak valid', 400);
    if (!Array.isArray(items) || items.some((item: any) => !item || typeof item.productId !== 'string' || !Number.isInteger(item.quantity) || item.quantity <= 0)) throw new AppError('Item pesanan atau jumlah tidak valid', 400);

    const order = await this.orderService.checkout({
      userId: req.user!.userId,
      shippingAddress,
      notes,
      paymentMethod,
      items,
    });

    res.status(201).json({ success: true, message: 'Pesanan berhasil dibuat', data: order });
  };

  getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    const orders = await this.orderService.getMyOrders(req.user!.userId);
    res.status(200).json({ success: true, data: orders });
  };

  getAllOrders = async (_req: AuthRequest, res: Response): Promise<void> => {
    const orders = await this.orderService.getAllOrders();
    res.status(200).json({ success: true, data: orders });
  };

  getDetail = async (req: AuthRequest, res: Response): Promise<void> => {
    const order = await this.orderService.getOrderDetail(
      req.params.id as string,
      req.user!.userId,
      req.user!.role
    );
    res.status(200).json({ success: true, data: order });
  };

  updateStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    const { status, notes } = req.body ?? {};
    if (!status) throw new AppError('Status pesanan wajib diisi', 400);
    if (!['PROCESSING', 'READY_TO_SHIP', 'CANCELLED'].includes(status)) throw new AppError('Transisi status tidak valid', 400);

    const order = await this.orderService.updateOrderStatus(req.params.id as string, status, notes);
    res.status(200).json({ success: true, message: 'Status pesanan diperbarui', data: order });
  };

  shipOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    const { courierName, courierPhone, notes } = req.body;
    if (!courierName) throw new AppError('Nama kurir wajib diisi', 400);

    const shipment = await this.orderService.shipOrder(req.params.id as string, {
      courierName,
      courierPhone,
      notes,
    });
    res.status(200).json({ success: true, message: 'Pesanan diserahkan ke kurir', data: shipment });
  };

  completeOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    const order = await this.orderService.confirmDelivery(
      req.params.id as string,
      req.user!.userId
    );
    res.status(200).json({ success: true, message: 'Pesanan selesai diterima', data: order });
  };
}
