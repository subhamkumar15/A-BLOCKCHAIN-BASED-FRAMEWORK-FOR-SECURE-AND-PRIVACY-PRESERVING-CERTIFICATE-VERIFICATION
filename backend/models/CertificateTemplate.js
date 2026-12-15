import mongoose from 'mongoose';

const certificateTemplateSchema = new mongoose.Schema(
  {
    templateId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    orgId: { type: String, required: true },
    orgName: { type: String, required: true },
    description: { type: String },
    frameStyle: {
      type: String,
      enum: ['royal', 'cyber', 'minimal', 'hologram'],
      default: 'royal',
    },
    titlePlaceholder: { type: String, default: 'Certificate of Excellence' },
    defaultValidityYears: { type: Number, default: 0 }, // 0 = permanent
    customFields: [
      {
        key: String,
        label: String,
        fieldType: { type: String, enum: ['text', 'number', 'date', 'select'], default: 'text' },
        required: { type: Boolean, default: false },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CertificateTemplate = mongoose.model('CertificateTemplate', certificateTemplateSchema);
