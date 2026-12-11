import { Router } from 'express';
import { PaymentRepository } from './payment.repository';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';
import { uploadPaymentProof } from '../../middlewares/upload.middleware';

const router = Router();
const paymentRepository = new PaymentRepository();
const paymentService = new PaymentService(paymentRepository);
const paymentController = new PaymentController(paymentService);

router.post('/orders/:orderId/payment', authenticate, authorizeRoles('CUSTOMER'), uploadPaymentProof, paymentController.uploadProofFile);
router.get('/admin/payments/:id/proof', authenticate, authorizeRoles('ADMIN'), paymentController.getProof);

export default router;
