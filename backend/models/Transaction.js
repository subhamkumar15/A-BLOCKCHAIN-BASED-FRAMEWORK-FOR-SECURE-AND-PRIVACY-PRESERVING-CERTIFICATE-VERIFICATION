import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    txHash: { type: String, required: true, unique: true, index: true },
    blockNumber: { type: Number, required: true, index: true },
    from: { type: String },
    to: { type: String },
    method: {
      type: String,
      enum: ['issueCertificate', 'revokeCertificate', 'registerBatchRoot', 'registerIssuer', 'setIssuerStatus'],
      required: true,
      index: true,
    },
    certId: { type: String, index: true },
    merkleRoot: { type: String },
    gasUsed: { type: String, default: '68,450' },
    status: { type: String, enum: ['CONFIRMED', 'PENDING', 'FAILED'], default: 'CONFIRMED' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
