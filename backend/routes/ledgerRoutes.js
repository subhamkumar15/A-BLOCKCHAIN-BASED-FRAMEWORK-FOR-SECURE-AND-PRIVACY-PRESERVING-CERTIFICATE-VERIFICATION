import express from 'express';
import { getTransactions, getTelemetry } from '../controllers/ledgerController.js';

const router = express.Router();

router.get('/transactions', getTransactions);
router.get('/telemetry', getTelemetry);

export default router;
