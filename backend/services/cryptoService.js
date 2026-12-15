import crypto from 'crypto';
import { ethers } from 'ethers';

/**
 * Computes SHA-256 hash of a string or Buffer.
 * Returns hexadecimal digest.
 */
export const computeSha256 = (data) => {
  const hash = crypto.createHash('sha256');
  if (Buffer.isBuffer(data)) {
    hash.update(data);
  } else {
    hash.update(String(data), 'utf8');
  }
  return hash.digest('hex');
};

/**
 * Encrypts a buffer or string using AES-256-GCM.
 * Uses a 32-byte secret key and 12-byte IV.
 * Returns { iv, authTag, encryptedData } in hex.
 */
export const encryptAES256GCM = (dataBuffer, secretKeyHex) => {
  const key = secretKeyHex
    ? Buffer.from(secretKeyHex, 'hex')
    : crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const inputBuffer = Buffer.isBuffer(dataBuffer) ? dataBuffer : Buffer.from(dataBuffer, 'utf8');

  const encrypted = Buffer.concat([cipher.update(inputBuffer), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
    encryptedData: encrypted.toString('hex'),
    keyHex: key.toString('hex'),
  };
};

/**
 * Decrypts AES-256-GCM encrypted payload.
 */
export const decryptAES256GCM = (encryptedHex, keyHex, ivHex, authTagHex) => {
  const key = Buffer.from(keyHex, 'hex');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted;
};

/**
 * Generates an ECDSA keypair for issuing authority or holder.
 */
export const generateKeyPair = () => {
  const wallet = ethers.Wallet.createRandom();
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: wallet.publicKey,
    did: `did:certichain:${wallet.address.toLowerCase()}`,
  };
};

/**
 * Signs a certificate hash using issuer's private key (ECDSA secp256k1).
 */
export const signCertificateHash = async (hashHex, privateKey) => {
  const wallet = new ethers.Wallet(privateKey);
  const messageBytes = ethers.getBytes(`0x${hashHex.replace(/^0x/, '')}`);
  const signature = await wallet.signMessage(messageBytes);
  return {
    signature,
    signerAddress: wallet.address,
  };
};

/**
 * Verifies ECDSA signature against document hash.
 */
export const verifyCertificateSignature = (hashHex, signature, expectedAddress) => {
  try {
    const messageBytes = ethers.getBytes(`0x${hashHex.replace(/^0x/, '')}`);
    const recoveredAddress = ethers.verifyMessage(messageBytes, signature);
    return {
      isValid: recoveredAddress.toLowerCase() === expectedAddress.toLowerCase(),
      recoveredAddress,
    };
  } catch (error) {
    return { isValid: false, error: error.message };
  }
};

/**
 * Builds a W3C Verifiable Credential 2.0 compliant JSON structure.
 */
export const buildVerifiableCredential = ({
  certId,
  title,
  holderName,
  holderDid,
  issuerName,
  issuerDid,
  issueDate,
  expiryDate,
  grade,
  category,
  documentHash,
  txHash,
  signature,
}) => {
  return {
    '@context': [
      'https://www.w3.org/2018/credentials/v1',
      'https://w3id.org/security/suites/ed25519-2020/v1',
      'https://certichain.org/contexts/v2',
    ],
    id: `urn:uuid:${certId}`,
    type: ['VerifiableCredential', 'AcademicOrProfessionalCertificate'],
    issuer: {
      id: issuerDid || `did:certichain:issuer:${issuerName.toLowerCase().replace(/\s+/g, '-')}`,
      name: issuerName,
    },
    issuanceDate: new Date(issueDate).toISOString(),
    expirationDate: expiryDate && expiryDate !== 'PERMANENT' ? new Date(expiryDate).toISOString() : undefined,
    credentialSubject: {
      id: holderDid || `did:certichain:holder:${holderName.toLowerCase().replace(/\s+/g, '-')}`,
      name: holderName,
      achievementTitle: title,
      category,
      grade,
      documentSha256: documentHash,
    },
    evidence: [
      {
        id: `https://certichain.org/verify/${certId}`,
        type: ['BlockchainAnchorEvidence'],
        blockchain: 'Ethereum-Compatible EVM',
        transactionHash: txHash,
      },
    ],
    proof: {
      type: 'EcdsaSecp256k1Signature2019',
      created: new Date().toISOString(),
      proofPurpose: 'assertionMethod',
      verificationMethod: `${issuerDid}#key-1`,
      jws: signature || '0x_simulated_ecdsa_signature_proof',
    },
  };
};
