import { Certificate } from '../models/Certificate.js';
import { SharingLink } from '../models/SharingLink.js';
import { generateCertificatePdf, generateVerificationReportPdf } from '../services/pdfService.js';
import archiver from 'archiver';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * Exports single Certificate as official PDF.
 */
export const exportCertificatePdf = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certId: req.params.id.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const pdfBuffer = await generateCertificatePdf(cert);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${cert.certId}_Certificate.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Exports official Verification Result PDF report.
 */
export const exportVerificationReport = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certId: req.params.id.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const reportBuffer = await generateVerificationReportPdf(cert, {});
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${cert.certId}_Verification_Report.pdf"`);
    res.send(reportBuffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Exports all certificates owned by the user as a ZIP archive containing individual PDFs.
 */
export const exportHolderZip = async (req, res) => {
  try {
    const certs = await Certificate.find({ holderEmail: req.user.email.toLowerCase() });
    if (certs.length === 0) {
      return res.status(404).json({ success: false, message: 'No certificates found in vault' });
    }

    const archive = archiver('zip', { zlib: { level: 9 } });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="CertiChain_Vault_${Date.now()}.zip"`);
    archive.pipe(res);

    for (const cert of certs) {
      const pdfBuffer = await generateCertificatePdf(cert);
      archive.append(pdfBuffer, { name: `${cert.certId}_${cert.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf` });
    }

    await archive.finalize();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Creates a secure time-limited, password-protected sharing link.
 */
export const createSharingLink = async (req, res) => {
  try {
    const { certId, expiryDays = 7, password, isOneTimeOnly = false } = req.body;
    const cert = await Certificate.findOne({ certId: certId.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + expiryDays * 24 * 3600 * 1000);

    let passwordHash = null;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const link = await SharingLink.create({
      token,
      certId: cert.certId,
      expiresAt,
      passwordHash,
      isOneTimeOnly,
      createdByEmail: req.user.email,
    });

    const shareUrl = `${process.env.APP_URL || 'http://localhost:5173'}/#shared?token=${token}`;

    res.status(201).json({
      success: true,
      message: 'Shareable verification link generated',
      token,
      shareUrl,
      expiresAt,
      isPasswordProtected: Boolean(password),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Resolves a shared certificate via token.
 */
export const getSharedCertificate = async (req, res) => {
  try {
    const { token, password } = req.body;
    const link = await SharingLink.findOne({ token });

    if (!link) {
      return res.status(404).json({ success: false, message: 'Invalid or expired sharing link' });
    }

    if (new Date() > link.expiresAt) {
      return res.status(410).json({ success: false, message: 'This sharing link has expired' });
    }

    if (link.isOneTimeOnly && link.hasBeenUsed) {
      return res.status(410).json({ success: false, message: 'This one-time sharing link has already been accessed' });
    }

    if (link.passwordHash) {
      if (!password) {
        return res.status(401).json({ success: false, isPasswordProtected: true, message: 'Password required' });
      }
      const match = await bcrypt.compare(password, link.passwordHash);
      if (!match) {
        return res.status(401).json({ success: false, isPasswordProtected: true, message: 'Incorrect password' });
      }
    }

    link.viewCount += 1;
    link.hasBeenUsed = true;
    await link.save();

    const cert = await Certificate.findOne({ certId: link.certId });
    res.json({ success: true, certificate: cert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
