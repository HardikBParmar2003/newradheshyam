import { Router } from 'express';
import { AdminController } from './admin.controller';

const router = Router();

router.get('/dashboard', AdminController.getDashboardStats);
router.get('/customers', AdminController.getCustomers);

export default router;
