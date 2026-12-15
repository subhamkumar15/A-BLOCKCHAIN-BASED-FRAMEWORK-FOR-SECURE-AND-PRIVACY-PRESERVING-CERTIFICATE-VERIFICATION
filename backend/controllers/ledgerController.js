import { Transaction } from '../models/Transaction.js';
import { getBlockchainTelemetry } from '../services/blockchainService.js';

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ blockNumber: -1, createdAt: -1 });
    res.json({ success: true, count: transactions.length, transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getTelemetry = async (req, res) => {
  try {
    const telemetry = await getBlockchainTelemetry();
    res.json({ success: true, telemetry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
