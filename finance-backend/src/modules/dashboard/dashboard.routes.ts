import { Router } from 'express';
import * as dashboardController from './dashboard.controller';
import { authenticate } from '../../middlewares/authenticate';

const router = Router();

// All dashboard routes require authentication
// All roles (viewer, analyst, admin) can access
router.use(authenticate);

router.get('/summary', dashboardController.getSummary);
router.get('/categories', dashboardController.getCategoryBreakdown);
router.get('/recent', dashboardController.getRecentActivity);
router.get('/trends/monthly', dashboardController.getMonthlyTrends);

export default router;
