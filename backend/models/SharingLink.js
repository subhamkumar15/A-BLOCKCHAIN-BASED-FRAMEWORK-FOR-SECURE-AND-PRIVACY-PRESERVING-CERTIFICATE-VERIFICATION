import mongoose from 'mongoose';

const sharingLinkSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true, index: true },
    certId: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true },
    passwordHash: { type: String, default: null },
    isOneTimeOnly: { type: Boolean, default: false },
    hasBeenUsed: { type: Boolean, default: false },
    allowedViews: { type: Number, default: 0 }, // 0 = unlimited until expiration
    viewCount: { type: Number, default: 0 },
    createdByEmail: { type: String, required: true },
  },
  { timestamps: true }
);

export const SharingLink = mongoose.model('SharingLink', sharingLinkSchema);
