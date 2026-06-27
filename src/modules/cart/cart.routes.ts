import { Router } from 'express';
import { CartController } from './cart.controller';
import { validateRequest } from '../../middleware/validate';
import { addToCartSchema, updateCartSchema, deleteCartItemSchema } from './cart.validation';
import { protect } from '../../middleware/auth';

const router = Router();

// Middleware applied before validation
router.use(protect);

router.get('/', CartController.getCart);
router.post('/', validateRequest(addToCartSchema), CartController.addToCart);
router.put('/:id', validateRequest(updateCartSchema), CartController.updateQuantity);
router.delete('/:id', validateRequest(deleteCartItemSchema), CartController.removeItem);
router.delete('/', CartController.clearCart);

export default router;
