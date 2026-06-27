import { Router } from 'express';
import { ProductController } from './product.controller';
import { validateRequest } from '../../middleware/validate';
import { createProductSchema, updateProductSchema } from './product.validation';
import { protect, authorize } from '../../middleware/auth';

const router = Router();

router.get('/', ProductController.getProducts);
router.get('/:id', ProductController.getProduct);

// Admin routes
router.post('/', protect, authorize('admin'), validateRequest(createProductSchema), ProductController.createProduct);
router.put('/:id', protect, authorize('admin'), validateRequest(updateProductSchema), ProductController.updateProduct);
router.delete('/:id', protect, authorize('admin'), ProductController.deleteProduct);

export default router;
