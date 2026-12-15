import mongoose from 'mongoose';

const certificateEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    certId: { type: String, required: true, index: true },
    eventType: {
      type: String,
      enum: [
        'CREATED',
        'ISSUED',
        'ANCHORED_ON_CHAIN',
        'VERIFIED',
        'AMENDED',
        'RENEWED',
        'REPLACED',
        'REVOKED',
        'ZKP_PROVEN',
        'DOWNLOADED',
      ],
      required: true,
      index: true,
    },
    actor: { type: String, default: 'System' },
    actorRole: { type: String, default: 'SYSTEM' },
    description: { type: String, required: true },
    details: { type: Object, default: {} },
    txHash: { type: String },
    blockNumber: { type: Number },
    ipAddress: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const CertificateEvent = mongoose.model('CertificateEvent', certificateEventSchema);
