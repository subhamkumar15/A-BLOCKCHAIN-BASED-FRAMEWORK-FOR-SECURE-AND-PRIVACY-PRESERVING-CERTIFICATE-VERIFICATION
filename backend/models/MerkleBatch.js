import mongoose from 'mongoose';

const merkleBatchSchema = new mongoose.Schema(
  {
    batchId: { type: String, required: true, unique: true },
    merkleRoot: { type: String, required: true, unique: true, index: true },
    certificateCount: { type: Number, required: true },
    orgId: { type: String, required: true },
    orgName: { type: String, required: true },
    txHash: { type: String },
    blockNumber: { type: Number },
    leaves: [
      {
        certId: String,
        leafHash: String,
        holderEmail: String,
        leafIndex: Number,
      },
    ],
  },
  { timestamps: true }
);

export const MerkleBatch = mongoose.model('MerkleBatch', merkleBatchSchema);
