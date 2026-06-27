import { Router } from 'express';
import { UserController } from './user.controller';
import { validateRequest } from '../../middleware/validate';
import { getUserSchema, updateUserSchema } from './user.validation';
import { protect, authorize } from '../../middleware/auth';

const router = Router();

// Apply auth middleware before validation as requested
router.use(protect);
router.use(authorize('admin'));

router.get('/', UserController.getUsers);
router.get('/:id', validateRequest(getUserSchema), UserController.getUser);
router.put('/:id', validateRequest(updateUserSchema), UserController.updateUser);

export default router;
