import { Router } from 'express';
import { ReminderController } from './reminder.controller';
import { validateRequest } from '../../middleware/validate';
import { sendReminderSchema } from './reminder.validation';
import { protect, authorize } from '../../middleware/auth';

const router = Router();

// Apply auth middleware before validation as requested
router.use(protect);
router.use(authorize('admin'));

router.get('/due', ReminderController.getDueReminders);
router.put('/:id/send', validateRequest(sendReminderSchema), ReminderController.markSent);

export default router;
