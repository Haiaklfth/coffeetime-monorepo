import { Router } from 'express';
import { OrderRepository } from './order.repository';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
const orderRepository = new OrderRepository();
const orderService = new OrderService(orderRepository);
const orderController = new OrderController(orderService);

router.get('/shipping-options', orderController.getShippingOptions);
router.post('/', authenticate, authorizeRoles('CUSTOMER'), orderController.checkout);
router.get('/my', authenticate, authorizeRoles('CUSTOMER'), orderController.getMyOrders);
router.get('/', authenticate, authorizeRoles('ADMIN'), orderController.getAllOrders);
router.get('/:id', authenticate, orderController.getDetail);

router.patch('/:id/status', authenticate, authorizeRoles('ADMIN'), orderController.updateStatus);
router.post('/:id/ship', authenticate, authorizeRoles('ADMIN'), orderController.shipOrder);
router.patch('/:id/complete', authenticate, authorizeRoles('CUSTOMER'), orderController.completeOrder);

export default router;