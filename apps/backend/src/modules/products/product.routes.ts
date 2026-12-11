import { Router } from 'express';
import { ProductRepository } from './product.repository';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
const productRepository = new ProductRepository();
const productService = new ProductService(productRepository);
const productController = new ProductController(productService);

router.get('/', productController.getCatalog);
router.get('/admin/all', authenticate, authorizeRoles('ADMIN'), productController.getAllForAdmin);
router.get('/:id', productController.getById);

router.post('/', authenticate, authorizeRoles('ADMIN'), productController.create);
router.patch('/:id', authenticate, authorizeRoles('ADMIN'), productController.update);
router.patch('/:id/archive', authenticate, authorizeRoles('ADMIN'), productController.archive);

export default router;