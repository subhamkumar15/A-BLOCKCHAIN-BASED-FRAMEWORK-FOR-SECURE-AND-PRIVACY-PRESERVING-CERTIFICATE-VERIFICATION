import express from 'express';
import { getOrganizations, updateOrgStatus, addSignatory } from '../controllers/orgController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('ADMIN'), getOrganizations);
router.post('/status', protect, authorize('ADMIN'), updateOrgStatus);
router.post('/signatories', protect, authorize('ISSUER', 'ADMIN'), addSignatory);

export default router;
