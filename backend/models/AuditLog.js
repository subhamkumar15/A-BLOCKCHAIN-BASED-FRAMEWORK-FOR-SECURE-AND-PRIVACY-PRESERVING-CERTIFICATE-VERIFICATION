import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    logId: { type: String, required: true, unique: true },
    userId: { type: String },
    userEmail: { type: String },
    userRole: { type: String },
    action: { type: String, required: true },
    details: { type: Object },
    ipAddress: { type: String },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
