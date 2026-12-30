import { Router } from 'express';
import {
  authenticate,
  authorizeRoles,
} from '../../core/middlewares/auth.middleware';
import { AdminController } from './admin.controller';
import { AdminRepository } from './admin.repository';
import { AdminService } from './admin.service';

const router = Router();
const adminRepository = new AdminRepository();
const adminService = new AdminService(adminRepository);
const adminController = new AdminController(adminService);

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/customers', adminController.getCustomers);
router.get('/settings', adminController.getSettings);
router.patch('/settings', adminController.updateSettings);
router.patch('/settings/password', adminController.changePassword);

export default router;
