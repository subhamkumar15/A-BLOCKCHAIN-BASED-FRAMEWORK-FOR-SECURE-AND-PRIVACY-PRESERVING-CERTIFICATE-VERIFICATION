import express from 'express';
import {
  exportCertificatePdf,
  exportVerificationReport,
  exportHolderZip,
  createSharingLink,
  getSharedCertificate,
} from '../controllers/exportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/certificate/:id/pdf', exportCertificatePdf);
router.get('/certificate/:id/report', exportVerificationReport);
router.get('/vault/zip', protect, exportHolderZip);
router.post('/share', protect, createSharingLink);
router.post('/shared', getSharedCertificate);

export default router;
