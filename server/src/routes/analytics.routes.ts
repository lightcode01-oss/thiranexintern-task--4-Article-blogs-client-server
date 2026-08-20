import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticateUser, requireAuthor, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/dashboard', authenticateUser, requireAuthor, AnalyticsController.getAuthorDashboard);
router.get('/admin', authenticateUser, requireAdmin, AnalyticsController.getAdminAnalytics);

export default router;
