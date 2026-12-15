import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { initBlockchain } from './config/blockchain.js';
import { seedDatabase } from './seeds/seedData.js';

import authRoutes from './routes/authRoutes.js';
import certRoutes from './routes/certRoutes.js';
import orgRoutes from './routes/orgRoutes.js';
import zkpRoutes from './routes/zkpRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import ledgerRoutes from './routes/ledgerRoutes.js';
import exportRoutes from './routes/exportRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static uploads / encrypted docs
app.use('/storage', express.static(path.join(__dirname, 'storage')));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'CertiChain Core API',
    version: '4.5.0',
    timestamp: new Date().toISOString(),
    protocol: 'W3C Verifiable Credentials 2.0 & zk-SNARK Selective Disclosure Engine',
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/certificates', certRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/zkp', zkpRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/export', exportRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();
    await initBlockchain();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 CertiChain Backend Server running on port ${PORT}`);
      console.log(`📡 REST API endpoint: http://localhost:${PORT}/api`);
      console.log(`🛡️  Health check:     http://localhost:${PORT}/api/health`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  }
};

startServer();
