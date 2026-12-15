import express from 'express';
import { generateZkpProof, verifyZkpProof } from '../controllers/zkpController.js';

const router = express.Router();

router.post('/generate', generateZkpProof);
router.post('/verify', verifyZkpProof);

export default router;
