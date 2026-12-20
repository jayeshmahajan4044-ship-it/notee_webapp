import { Router } from 'express';
import { handleDashboardStats } from '../controllers/task.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);
router.get('/stats', handleDashboardStats);

export default router;
