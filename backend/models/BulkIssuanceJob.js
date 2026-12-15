import mongoose from 'mongoose';

const bulkIssuanceJobSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, unique: true },
    orgId: { type: String, required: true, index: true },
    orgName: { type: String, required: true },
    totalRows: { type: Number, required: true },
    successfulCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    merkleRoot: { type: String },
    txHash: { type: String },
    status: {
      type: String,
      enum: ['PROCESSING', 'COMPLETED', 'FAILED'],
      default: 'PROCESSING',
    },
    errors: [{ row: Number, reason: String }],
    certificateIds: [{ type: String }],
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

export const BulkIssuanceJob = mongoose.model('BulkIssuanceJob', bulkIssuanceJobSchema);
