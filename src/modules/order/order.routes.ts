import { Router } from 'express';
import { OrderController } from './order.controller';
import { validateRequest } from '../../middleware/validate';
import { createWalkInOrderSchema } from './order.validation';
import { protect, authorize } from '../../middleware/auth';

const router = Router();

router.post('/walk-in', protect, authorize('admin'), validateRequest(createWalkInOrderSchema), OrderController.createWalkInOrder);
router.get('/', protect, authorize('admin'), OrderController.getOrders);
router.put('/:id', protect, authorize('admin'), OrderController.updateOrder);
router.delete('/:id', protect, authorize('admin'), OrderController.deleteOrder);

export default router;
