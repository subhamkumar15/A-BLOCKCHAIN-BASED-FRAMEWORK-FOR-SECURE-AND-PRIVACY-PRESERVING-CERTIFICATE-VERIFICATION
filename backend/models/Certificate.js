import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    certId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'EDUCATION',
        'PROFESSIONAL_LICENSE',
        'GOVERNMENT',
        'LEGAL',
        'EMPLOYMENT',
        'TRAINING',
        'SKILL',
        'OTHER',
      ],
      default: 'EDUCATION',
      required: true,
      index: true,
    },
    subcategory: { type: String },
    holderName: { type: String, required: true },
    holderEmail: { type: String, required: true, lowercase: true, index: true },
    holderDid: { type: String },
    issuerName: { type: String, required: true },
    issuerOrgId: { type: String, index: true },
    issuerWallet: { type: String },
    description: { type: String },
    issueDate: { type: String, required: true },
    expiryDate: { type: String, default: 'PERMANENT' },
    grade: { type: String },
    attributes: { type: Map, of: String, default: {} },

    // Cryptography & Integrity
    documentHash: { type: String, required: true, unique: true, index: true }, // SHA-256
    encryptedDocPath: { type: String },
    encryptionIv: { type: String },
    encryptionAuthTag: { type: String },
    digitalSignature: { type: String },
    signerAddress: { type: String },

    // Status and lifecycle
    status: {
      type: String,
      enum: ['VALID', 'REVOKED', 'EXPIRED', 'AMENDED'],
      default: 'VALID',
      index: true,
    },
    version: { type: Number, default: 1 },
    previousVersionId: { type: String, default: null },
    isRenewed: { type: Boolean, default: false },
    renewedFromId: { type: String, default: null },
    replacementForId: { type: String, default: null },

    // Blockchain Anchor
    txHash: { type: String, index: true },
    blockNumber: { type: Number },
    gasUsed: { type: String },
    onChainAnchored: { type: Boolean, default: false },
    metadataHash: { type: String },
    merkleRoot: { type: String },
    merkleProof: [{ type: String }],

    // Revocation details
    revocationReason: { type: String, default: null },
    revokedAt: { type: Date, default: null },
    revokedBy: { type: String, default: null },
    revocationTxHash: { type: String, default: null },

    // QR & Presentation
    qrDataUri: { type: String },
    verificationUrl: { type: String },
    frameStyle: {
      type: String,
      enum: ['royal', 'cyber', 'minimal', 'hologram'],
      default: 'royal',
    },
    templateId: { type: String },
  },
  { timestamps: true }
);

export const Certificate = mongoose.model('Certificate', certificateSchema);
