import express from 'express';
import type { Application, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler } from './core/middlewares/error.middleware';
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/products/product.routes';
import orderRoutes from './modules/orders/order.routes';
import paymentRoutes from './modules/payments/payment.routes';
import paymentProofRoutes from './modules/payments/payment-proof.routes';
import adminRoutes from './modules/admin/admin.routes';

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'CoffeeTime API is running!',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api', paymentProofRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;
