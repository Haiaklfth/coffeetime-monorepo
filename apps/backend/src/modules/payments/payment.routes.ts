import { Router } from 'express';
import { PaymentRepository } from './payment.repository';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
const paymentRepository = new PaymentRepository();
const paymentService = new PaymentService(paymentRepository);
const paymentController = new PaymentController(paymentService);

router.post('/:orderId/proof', authenticate, authorizeRoles('CUSTOMER'), paymentController.uploadProof);
router.post('/:orderId/gateway-callback', authenticate, paymentController.gatewayCallback);
router.patch('/:orderId/verify', authenticate, authorizeRoles('ADMIN'), paymentController.verifyManual);

export default router;