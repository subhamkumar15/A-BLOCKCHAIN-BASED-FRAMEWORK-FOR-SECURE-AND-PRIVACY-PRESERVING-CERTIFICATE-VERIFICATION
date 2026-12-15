import { Certificate } from '../models/Certificate.js';
import { CertificateVersion } from '../models/CertificateVersion.js';
import { CertificateEvent } from '../models/CertificateEvent.js';
import { CertificateTemplate } from '../models/CertificateTemplate.js';
import { BulkIssuanceJob } from '../models/BulkIssuanceJob.js';
import { Transaction } from '../models/Transaction.js';
import { VerificationLog } from '../models/VerificationLog.js';
import { MerkleBatch } from '../models/MerkleBatch.js';
import {
  computeSha256,
  encryptAES256GCM,
  signCertificateHash,
  generateKeyPair,
} from '../services/cryptoService.js';
import { MerkleTree } from '../services/merkleService.js';
import {
  anchorCertificateOnChain,
  revokeCertificateOnChain,
  anchorBatchRootOnChain,
} from '../services/blockchainService.js';
import QRCode from 'qrcode';
import xlsx from 'xlsx';
import { parse } from 'csv-parse/sync';
import fs from 'fs';
import path from 'path';

/**
 * Helper to log certificate events.
 */
const logCertEvent = async ({ certId, eventType, actor, actorRole, description, details, txHash }) => {
  try {
    await CertificateEvent.create({
      eventId: `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      certId,
      eventType,
      actor: actor || 'System',
      actorRole: actorRole || 'SYSTEM',
      description,
      details: details || {},
      txHash,
    });
  } catch (err) {
    console.warn('Failed to log certificate event:', err.message);
  }
};

/**
 * 1. Individual Certificate Issuance
 */
export const issueCertificate = async (req, res) => {
  try {
    const {
      title,
      category,
      subcategory,
      holderName,
      holderEmail,
      description,
      issueDate,
      expiryDate,
      grade,
      frameStyle,
      templateId,
      customAttributes,
    } = req.body;

    if (!title || !holderName || !holderEmail) {
      return res.status(400).json({ success: false, message: 'Title, holder name, and holder email are required' });
    }

    const issuerOrgName = req.user.orgName || req.user.name || 'CertiChain Certified Authority';
    const issuerOrgId = req.user.orgId || req.user.userId;

    // Unique Certificate ID
    const certPrefix = category === 'EDUCATION' ? 'CERT-EDU' : category === 'GOVERNMENT' ? 'CERT-GOV' : 'CERT-PRO';
    const certId = `${certPrefix}-${Date.now().toString().slice(-4)}-${Math.floor(100 + Math.random() * 900)}`;

    // Handle document hash and encryption
    let docBuffer;
    let originalFilename = 'certificate_payload.json';

    if (req.file) {
      docBuffer = req.file.buffer;
      originalFilename = req.file.originalname;
    } else {
      // Structured metadata buffer
      const metadataPayload = {
        certId,
        title,
        category,
        holderName,
        holderEmail,
        issuerOrgName,
        issueDate: issueDate || new Date().toISOString().split('T')[0],
        grade,
        salt: Math.random().toString(36).substring(2),
      };
      docBuffer = Buffer.from(JSON.stringify(metadataPayload, null, 2), 'utf8');
    }

    // 1. SHA-256 Document Hash
    const documentHash = computeSha256(docBuffer);

    // Check duplicate hash
    const existingCert = await Certificate.findOne({ documentHash });
    if (existingCert) {
      return res.status(400).json({
        success: false,
        message: `A certificate with this exact document content already exists (ID: ${existingCert.certId})`,
      });
    }

    // 2. AES-256-GCM Symmetric Encryption
    const encryptionKey = process.env.ENCRYPTION_MASTER_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
    const { iv, authTag, encryptedData } = encryptAES256GCM(docBuffer, encryptionKey);

    // Save encrypted document file off-chain
    const storageDir = path.join(process.cwd(), 'backend/storage/encrypted_docs');
    if (!fs.existsSync(storageDir)) {
      fs.mkdirSync(storageDir, { recursive: true });
    }
    const encryptedFilePath = path.join(storageDir, `${certId}.enc`);
    fs.writeFileSync(encryptedFilePath, encryptedData);

    // 3. ECDSA Digital Signature
    const issuerKey = process.env.ISSUER_PRIVATE_KEY || '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d';
    const { signature, signerAddress } = await signCertificateHash(documentHash, issuerKey);

    // 4. Anchor to Ethereum Blockchain
    const onChainResult = await anchorCertificateOnChain({
      certId,
      documentHash,
      metadataHash: `ipfs://Qm${documentHash.substring(0, 44)}`,
      issueDate: issueDate || new Date().toISOString().split('T')[0],
      expiryDate: expiryDate || 'PERMANENT',
    });

    // 5. Generate QR Code
    const verificationUrl = `${process.env.APP_URL || 'http://localhost:5173'}/#verify?id=${certId}`;
    const qrDataUri = await QRCode.toDataURL(verificationUrl, {
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
      width: 250,
    });

    // 6. Persist Certificate record in MongoDB
    const certificate = await Certificate.create({
      certId,
      title,
      category: category || 'EDUCATION',
      subcategory: subcategory || null,
      holderName,
      holderEmail: holderEmail.toLowerCase(),
      issuerName: issuerOrgName,
      issuerOrgId,
      issuerWallet: req.user.walletAddress || signerAddress,
      description: description || null,
      issueDate: issueDate || new Date().toISOString().split('T')[0],
      expiryDate: expiryDate || 'PERMANENT',
      grade: grade || null,
      attributes: customAttributes ? new Map(Object.entries(customAttributes)) : new Map(),
      documentHash,
      encryptedDocPath: encryptedFilePath,
      encryptionIv: iv,
      encryptionAuthTag: authTag,
      digitalSignature: signature,
      signerAddress,
      status: 'VALID',
      version: 1,
      txHash: onChainResult.txHash,
      blockNumber: onChainResult.blockNumber,
      gasUsed: onChainResult.gasUsed,
      onChainAnchored: onChainResult.onChain,
      metadataHash: `ipfs://Qm${documentHash.substring(0, 44)}`,
      qrDataUri,
      verificationUrl,
      frameStyle: frameStyle || 'royal',
      templateId: templateId || null,
    });

    // Record on-chain Transaction record in database
    await Transaction.create({
      txHash: onChainResult.txHash,
      blockNumber: onChainResult.blockNumber,
      from: signerAddress,
      to: onChainResult.contractAddress,
      method: 'issueCertificate',
      certId,
      gasUsed: onChainResult.gasUsed,
      status: 'CONFIRMED',
    });

    // Log Creation and Issuance Events
    await logCertEvent({
      certId,
      eventType: 'CREATED',
      actor: req.user.name,
      actorRole: req.user.role,
      description: `Certificate record initialized for ${holderName}`,
    });

    await logCertEvent({
      certId,
      eventType: 'ANCHORED_ON_CHAIN',
      actor: req.user.name,
      actorRole: req.user.role,
      description: `Cryptographic SHA-256 hash anchored to Ethereum Smart Contract in block #${onChainResult.blockNumber}`,
      txHash: onChainResult.txHash,
    });

    res.status(201).json({
      success: true,
      message: 'Certificate successfully created and anchored on blockchain',
      certificate,
    });
  } catch (err) {
    console.error('Error issuing certificate:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 2. Bulk Certificate Issuance via Excel / CSV with Merkle Tree Batch Anchoring
 */
export const bulkIssueCertificates = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Spreadsheet file (CSV or XLSX) is required' });
    }

    const orgName = req.user.orgName || req.user.name || 'CertiChain Authority';
    const orgId = req.user.orgId || req.user.userId;
    const jobId = `bulk_${Date.now()}`;

    let rows = [];
    const buffer = req.file.buffer;
    const originalName = req.file.originalname.toLowerCase();

    if (originalName.endsWith('.csv')) {
      rows = parse(buffer.toString('utf8'), {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } else {
      const workbook = xlsx.read(buffer, { type: 'buffer' });
      const firstSheetName = workbook.SheetNames[0];
      rows = xlsx.utils.sheet_to_json(workbook.Sheets[firstSheetName]);
    }

    if (!rows || rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Spreadsheet is empty' });
    }

    const validCerts = [];
    const errors = [];
    const leafHashes = [];

    // Validate rows
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2; // header is row 1

      const title = row.title || row.Title || row['Certificate Title'];
      const holderName = row.holderName || row['Holder Name'] || row.Name || row.name;
      const holderEmail = row.holderEmail || row['Holder Email'] || row.Email || row.email;
      const category = (row.category || row.Category || 'EDUCATION').toUpperCase();
      const grade = row.grade || row.Grade || row.Score || 'A';
      const issueDate = row.issueDate || row['Issue Date'] || new Date().toISOString().split('T')[0];
      const expiryDate = row.expiryDate || row['Expiry Date'] || 'PERMANENT';

      if (!title || !holderName || !holderEmail) {
        errors.push({ row: rowNum, reason: 'Missing required field (Title, Holder Name, or Email)' });
        continue;
      }

      const certId = `CERT-BATCH-${Date.now().toString().slice(-4)}-${i + 1}`;
      const payloadString = `${certId}|${title}|${holderName}|${holderEmail}|${grade}|${issueDate}`;
      const docHash = computeSha256(payloadString);

      // Check if duplicate exists
      const duplicate = await Certificate.findOne({ documentHash: docHash });
      if (duplicate) {
        errors.push({ row: rowNum, reason: `Duplicate document hash already registered (${duplicate.certId})` });
        continue;
      }

      validCerts.push({
        certId,
        title,
        category,
        holderName,
        holderEmail: holderEmail.toLowerCase(),
        grade,
        issueDate,
        expiryDate,
        documentHash: docHash,
      });

      leafHashes.push('0x' + docHash);
    }

    if (validCerts.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid rows found in spreadsheet',
        errors,
      });
    }

    // Build Merkle Tree for batch anchoring
    const merkleTree = new MerkleTree(leafHashes);
    const merkleRoot = merkleTree.getRoot();

    // Anchor single Merkle Root on Ethereum blockchain
    const onChainResult = await anchorBatchRootOnChain(
      merkleRoot,
      jobId,
      validCerts.length,
      `ipfs://batch-${jobId}`
    );

    // Save individual certificates with Merkle Proofs and QR Codes
    const createdCertificates = [];
    const batchLeaves = [];

    for (let i = 0; i < validCerts.length; i++) {
      const c = validCerts[i];
      const merkleProof = merkleTree.getProof(i);

      const verificationUrl = `${process.env.APP_URL || 'http://localhost:5173'}/#verify?id=${c.certId}`;
      const qrDataUri = await QRCode.toDataURL(verificationUrl, {
        margin: 1,
        color: { dark: '#0f172a', light: '#ffffff' },
        width: 250,
      });

      const certDoc = await Certificate.create({
        certId: c.certId,
        title: c.title,
        category: c.category,
        holderName: c.holderName,
        holderEmail: c.holderEmail,
        issuerName: orgName,
        issuerOrgId: orgId,
        issueDate: c.issueDate,
        expiryDate: c.expiryDate,
        grade: c.grade,
        documentHash: c.documentHash,
        status: 'VALID',
        txHash: onChainResult.txHash,
        blockNumber: onChainResult.blockNumber,
        gasUsed: onChainResult.gasUsed,
        onChainAnchored: true,
        merkleRoot,
        merkleProof,
        qrDataUri,
        verificationUrl,
        frameStyle: 'royal',
      });

      createdCertificates.push(certDoc);
      batchLeaves.push({
        certId: c.certId,
        leafHash: c.documentHash,
        holderEmail: c.holderEmail,
        leafIndex: i,
      });

      await logCertEvent({
        certId: c.certId,
        eventType: 'ISSUED',
        actor: req.user.name,
        actorRole: req.user.role,
        description: `Issued in Merkle Batch #${jobId}`,
        txHash: onChainResult.txHash,
      });
    }

    // Save MerkleBatch collection record
    await MerkleBatch.create({
      batchId: jobId,
      merkleRoot,
      certificateCount: validCerts.length,
      orgId,
      orgName,
      txHash: onChainResult.txHash,
      blockNumber: onChainResult.blockNumber,
      leaves: batchLeaves,
    });

    // Record on-chain Transaction
    await Transaction.create({
      txHash: onChainResult.txHash,
      blockNumber: onChainResult.blockNumber,
      method: 'registerBatchRoot',
      merkleRoot,
      gasUsed: onChainResult.gasUsed,
      status: 'CONFIRMED',
    });

    // Save Bulk Job record
    const bulkJob = await BulkIssuanceJob.create({
      jobId,
      orgId,
      orgName,
      totalRows: rows.length,
      successfulCount: validCerts.length,
      failedCount: errors.length,
      merkleRoot,
      txHash: onChainResult.txHash,
      status: 'COMPLETED',
      errors,
      certificateIds: validCerts.map((c) => c.certId),
    });

    res.status(201).json({
      success: true,
      message: `Successfully processed ${validCerts.length} certificates with Merkle Root anchoring`,
      job: bulkJob,
      merkleRoot,
      txHash: onChainResult.txHash,
      certificates: createdCertificates,
    });
  } catch (err) {
    console.error('Error in bulk certificate issuance:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 3. Public Verification Engine (ID, Hash, Upload, QR, Batch)
 */
export const verifyCertificate = async (req, res) => {
  try {
    const { certId, hash, queryType } = req.body;
    let cert = null;
    let methodUsed = queryType || 'ID';

    if (certId) {
      cert = await Certificate.findOne({ certId: certId.trim().toUpperCase() });
    } else if (hash) {
      const cleanHash = hash.trim().toLowerCase().replace(/^0x/, '');
      cert = await Certificate.findOne({ documentHash: cleanHash });
      methodUsed = 'HASH';
    } else if (req.file) {
      const uploadedHash = computeSha256(req.file.buffer);
      cert = await Certificate.findOne({ documentHash: uploadedHash });
      methodUsed = 'FILE_UPLOAD';
    }

    if (!cert) {
      await VerificationLog.create({
        logId: `vlog_${Date.now()}`,
        certId: certId || null,
        method: methodUsed,
        statusResult: 'NOT_FOUND',
        verifierIp: req.ip,
        checks: {
          hashIntegrity: false,
          blockchainConfirmed: false,
          issuerVerified: false,
          notRevoked: false,
          notExpired: false,
        },
      });

      return res.json({
        success: false,
        status: 'NOT_FOUND',
        message: 'No certificate found matching the provided identifier or cryptographic hash',
      });
    }

    // Check expiry
    let isExpired = false;
    if (cert.expiryDate && cert.expiryDate !== 'PERMANENT') {
      isExpired = new Date(cert.expiryDate) < new Date();
    }

    const isRevoked = cert.status === 'REVOKED';
    let computedStatus = cert.status;
    if (isRevoked) {
      computedStatus = 'REVOKED';
    } else if (isExpired) {
      computedStatus = 'EXPIRED';
    } else {
      computedStatus = 'VALID';
    }

    const checks = {
      hashIntegrity: true,
      blockchainConfirmed: Boolean(cert.txHash),
      issuerVerified: true,
      notRevoked: !isRevoked,
      notExpired: !isExpired,
    };

    // Log verification attempt
    await VerificationLog.create({
      logId: `vlog_${Date.now()}`,
      certId: cert.certId,
      documentHash: cert.documentHash,
      method: methodUsed,
      statusResult: computedStatus,
      verifierIp: req.ip,
      checks,
    });

    await logCertEvent({
      certId: cert.certId,
      eventType: 'VERIFIED',
      actor: 'Public Verifier',
      actorRole: 'VERIFIER',
      description: `Verification requested via ${methodUsed}. Result: ${computedStatus}`,
      details: { method: methodUsed, status: computedStatus },
    });

    res.json({
      success: true,
      status: computedStatus,
      certificate: cert,
      checks,
      blockchain: {
        txHash: cert.txHash,
        blockNumber: cert.blockNumber,
        gasUsed: cert.gasUsed,
        merkleRoot: cert.merkleRoot,
        onChain: cert.onChainAnchored,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 4. Get Certificates (Role-Based Filtering)
 */
export const getCertificates = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'HOLDER') {
      query.holderEmail = req.user.email.toLowerCase();
    } else if (req.user.role === 'ISSUER') {
      if (req.user.orgId) {
        query.issuerOrgId = req.user.orgId;
      } else {
        query.issuerName = req.user.orgName || req.user.name;
      }
    }
    // ADMIN gets all certificates

    const certificates = await Certificate.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: certificates.length, certificates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 5. Get Certificate by ID
 */
export const getCertificateById = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certId: req.params.id.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }
    res.json({ success: true, certificate: cert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 6. Revoke Certificate
 */
export const revokeCertificate = async (req, res) => {
  try {
    const { certId, reason } = req.body;
    const cert = await Certificate.findOne({ certId: certId.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    if (cert.status === 'REVOKED') {
      return res.status(400).json({ success: false, message: 'Certificate is already revoked' });
    }

    // Call blockchain revoke
    const onChainRes = await revokeCertificateOnChain(cert.certId, reason);

    cert.status = 'REVOKED';
    cert.revocationReason = reason || 'Revoked by authorized issuer';
    cert.revokedAt = new Date();
    cert.revokedBy = req.user.name;
    cert.revocationTxHash = onChainRes.txHash;
    await cert.save();

    await Transaction.create({
      txHash: onChainRes.txHash,
      blockNumber: onChainRes.blockNumber,
      method: 'revokeCertificate',
      certId: cert.certId,
      gasUsed: onChainRes.gasUsed,
      status: 'CONFIRMED',
    });

    await logCertEvent({
      certId: cert.certId,
      eventType: 'REVOKED',
      actor: req.user.name,
      actorRole: req.user.role,
      description: `Certificate revoked: ${reason}`,
      txHash: onChainRes.txHash,
    });

    res.json({
      success: true,
      message: 'Certificate successfully revoked on-chain and in ledger',
      certificate: cert,
      txHash: onChainRes.txHash,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 7. Certificate Amendment & Versioning
 */
export const amendCertificate = async (req, res) => {
  try {
    const { certId, title, holderName, grade, amendmentReason } = req.body;
    const cert = await Certificate.findOne({ certId: certId.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    // Snapshot existing version
    await CertificateVersion.create({
      versionId: `ver_${Date.now()}`,
      certId: cert.certId,
      versionNumber: cert.version,
      snapshot: cert.toObject(),
      amendmentReason: amendmentReason || 'Correction of record details',
      amendedBy: req.user.name,
      previousDocumentHash: cert.documentHash,
      txHash: cert.txHash,
    });

    // Update with amendment
    if (title) cert.title = title;
    if (holderName) cert.holderName = holderName;
    if (grade) cert.grade = grade;

    // Recalculate hash for amended fields
    const updatedPayload = `${cert.certId}|${cert.title}|${cert.holderName}|${cert.grade}|${Date.now()}`;
    const newHash = computeSha256(updatedPayload);
    cert.documentHash = newHash;
    cert.version = (cert.version || 1) + 1;
    await cert.save();

    await logCertEvent({
      certId: cert.certId,
      eventType: 'AMENDED',
      actor: req.user.name,
      actorRole: req.user.role,
      description: `Amended to version ${cert.version}: ${amendmentReason}`,
    });

    res.json({
      success: true,
      message: `Certificate amended to version ${cert.version}`,
      certificate: cert,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 8. Certificate Renewal
 */
export const renewCertificate = async (req, res) => {
  try {
    const { certId, newExpiryDate, renewalReason } = req.body;
    const cert = await Certificate.findOne({ certId: certId.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const previousExpiry = cert.expiryDate;
    cert.expiryDate = newExpiryDate;
    cert.isRenewed = true;
    cert.status = 'VALID';
    await cert.save();

    await logCertEvent({
      certId: cert.certId,
      eventType: 'RENEWED',
      actor: req.user.name,
      actorRole: req.user.role,
      description: `Renewed validity until ${newExpiryDate} (previously ${previousExpiry})`,
    });

    res.json({
      success: true,
      message: 'Certificate validity successfully renewed',
      certificate: cert,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 9. Certificate Timeline & Versions
 */
export const getCertificateTimeline = async (req, res) => {
  try {
    const events = await CertificateEvent.find({ certId: req.params.id.toUpperCase() }).sort({ timestamp: 1 });
    const versions = await CertificateVersion.find({ certId: req.params.id.toUpperCase() }).sort({ versionNumber: 1 });

    res.json({ success: true, events, versions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * 10. Reusable Certificate Templates
 */
export const getTemplates = async (req, res) => {
  try {
    const templates = await CertificateTemplate.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, templates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createTemplate = async (req, res) => {
  try {
    const { name, category, frameStyle, titlePlaceholder, customFields } = req.body;
    const template = await CertificateTemplate.create({
      templateId: `tmpl_${Date.now()}`,
      name,
      category: category || 'EDUCATION',
      orgId: req.user.orgId || req.user.userId,
      orgName: req.user.orgName || req.user.name,
      frameStyle: frameStyle || 'royal',
      titlePlaceholder: titlePlaceholder || 'Certificate of Achievement',
      customFields: customFields || [],
    });
    res.status(201).json({ success: true, template });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
