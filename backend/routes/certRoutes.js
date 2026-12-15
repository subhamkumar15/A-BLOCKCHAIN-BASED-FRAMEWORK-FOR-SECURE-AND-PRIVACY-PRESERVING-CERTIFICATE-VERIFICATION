import express from 'express';
import {
  issueCertificate,
  bulkIssueCertificates,
  verifyCertificate,
  getCertificates,
  getCertificateById,
  revokeCertificate,
  amendCertificate,
  renewCertificate,
  getCertificateTimeline,
  getTemplates,
  createTemplate,
} from '../controllers/certController.js';
import { protect, authorize, optionalAuth } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public verification
router.post('/verify', upload.single('document'), verifyCertificate);

// Protected routes
router.get('/', protect, getCertificates);
router.get('/templates', protect, getTemplates);
router.post('/templates', protect, authorize('ISSUER', 'ADMIN'), createTemplate);
router.get('/:id', optionalAuth, getCertificateById);
router.get('/:id/timeline', getCertificateTimeline);

// Issuance & Lifecycle Management
router.post('/issue', protect, authorize('ISSUER', 'ADMIN'), upload.single('document'), issueCertificate);
router.post('/bulk', protect, authorize('ISSUER', 'ADMIN'), upload.single('spreadsheet'), bulkIssueCertificates);
router.post('/revoke', protect, authorize('ISSUER', 'ADMIN'), revokeCertificate);
router.post('/amend', protect, authorize('ISSUER', 'ADMIN'), amendCertificate);
router.post('/renew', protect, authorize('ISSUER', 'ADMIN'), renewCertificate);

export default router;
