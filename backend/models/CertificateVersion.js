import mongoose from 'mongoose';

const certificateVersionSchema = new mongoose.Schema(
  {
    versionId: { type: String, required: true, unique: true },
    certId: { type: String, required: true, index: true },
    versionNumber: { type: Number, required: true },
    snapshot: { type: Object, required: true },
    amendmentReason: { type: String, required: true },
    amendedBy: { type: String, required: true },
    previousDocumentHash: { type: String },
    newDocumentHash: { type: String },
    txHash: { type: String },
  },
  { timestamps: true }
);

export const CertificateVersion = mongoose.model('CertificateVersion', certificateVersionSchema);
