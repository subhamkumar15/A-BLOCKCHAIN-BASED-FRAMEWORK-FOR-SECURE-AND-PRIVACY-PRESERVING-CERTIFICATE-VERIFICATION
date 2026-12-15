import mongoose from 'mongoose';

const verificationLogSchema = new mongoose.Schema(
  {
    logId: { type: String, required: true, unique: true },
    certId: { type: String, index: true },
    documentHash: { type: String },
    method: {
      type: String,
      enum: ['ID', 'HASH', 'FILE_UPLOAD', 'QR_CODE', 'ZKP_PROOF', 'BATCH'],
      required: true,
    },
    statusResult: {
      type: String,
      enum: ['VALID', 'REVOKED', 'EXPIRED', 'INVALID', 'NOT_FOUND'],
      required: true,
    },
    verifierIp: { type: String },
    checks: {
      hashIntegrity: Boolean,
      blockchainConfirmed: Boolean,
      issuerVerified: Boolean,
      notRevoked: Boolean,
      notExpired: Boolean,
    },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const VerificationLog = mongoose.model('VerificationLog', verificationLogSchema);
