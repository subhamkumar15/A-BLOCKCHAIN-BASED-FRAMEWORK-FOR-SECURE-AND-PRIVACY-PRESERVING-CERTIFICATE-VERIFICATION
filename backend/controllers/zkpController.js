import { Certificate } from '../models/Certificate.js';
import {
  buildSelectiveDisclosureProof,
  verifySelectiveDisclosureToken,
} from '../services/zkpService.js';

/**
 * Generates a Zero-Knowledge Proof Selective Disclosure Token for a Certificate.
 */
export const generateZkpProof = async (req, res) => {
  try {
    const { certId, discloseTitle, discloseHolder, discloseEmail, discloseGrade, minGradeThreshold } = req.body;

    const cert = await Certificate.findOne({ certId: certId.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const discloseOptions = {
      title: discloseTitle !== false,
      holderName: Boolean(discloseHolder),
      holderEmail: Boolean(discloseEmail),
      grade: Boolean(discloseGrade),
    };

    let thresholdCheck = null;
    if (minGradeThreshold) {
      thresholdCheck = { field: 'grade', min: parseFloat(minGradeThreshold) };
    }

    const zkpPayload = buildSelectiveDisclosureProof({
      certificate: cert,
      discloseOptions,
      thresholdCheck,
    });

    res.json({
      success: true,
      message: 'Zero-Knowledge Proof selective disclosure payload generated',
      zkpPayload,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Verifies a Zero-Knowledge Proof Selective Disclosure Token.
 */
export const verifyZkpProof = async (req, res) => {
  try {
    const { proofToken } = req.body;
    let parsedToken;

    if (typeof proofToken === 'string') {
      try {
        parsedToken = JSON.parse(proofToken);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON payload in proof token' });
      }
    } else {
      parsedToken = proofToken;
    }

    if (!parsedToken || !parsedToken.credentialId) {
      return res.status(400).json({ success: false, message: 'Malformed ZKP token: missing credentialId' });
    }

    const cert = await Certificate.findOne({ certId: parsedToken.credentialId.toUpperCase() });
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Referenced credential not found in ledger' });
    }

    const verificationResult = verifySelectiveDisclosureToken(parsedToken, cert);

    res.json({
      success: true,
      verification: verificationResult,
      certificate: {
        certId: cert.certId,
        status: cert.status,
        issuerName: cert.issuerName,
        issueDate: cert.issueDate,
        expiryDate: cert.expiryDate,
        txHash: cert.txHash,
        documentHash: cert.documentHash,
        ...verificationResult.disclosedClaims,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
