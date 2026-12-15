import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    orgId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    licenseNumber: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: ['GOVERNMENT', 'EDUCATION', 'PROFESSIONAL', 'LEGAL', 'HEALTHCARE', 'OTHER'],
      default: 'EDUCATION',
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'],
      default: 'PENDING',
    },
    adminEmail: { type: String, required: true },
    contactEmail: { type: String },
    website: { type: String },
    description: { type: String },
    verificationDocumentUrl: { type: String },
    walletAddress: { type: String },
    isAuthorizedOnChain: { type: Boolean, default: false },
    authorizedSignatories: [
      {
        name: String,
        title: String,
        email: String,
        publicKey: String,
      },
    ],
    issuanceLimit: { type: Number, default: 10000 },
    totalIssued: { type: Number, default: 0 },
    approvedAt: { type: Date },
    approvedBy: { type: String },
    rejectionReason: { type: String },
  },
  { timestamps: true }
);

export const Organization = mongoose.model('Organization', organizationSchema);
