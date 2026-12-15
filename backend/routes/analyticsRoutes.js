import express from 'express';
import { getSystemAnalytics, getOrganizationAnalytics } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSystemAnalytics);
router.get('/organization', protect, authorize('ISSUER'), getOrganizationAnalytics);

export default router;
