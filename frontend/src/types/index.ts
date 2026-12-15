export type Role = 'ADMIN' | 'ISSUER' | 'HOLDER';

export interface User {
  userId: string;
  name: string;
  email: string;
  role: Role;
  orgId?: string | null;
  orgName?: string | null;
  licenseNumber?: string | null;
  did?: string | null;
  walletAddress?: string | null;
  isVerified?: boolean;
}

export type CertificateCategory =
  | 'EDUCATION'
  | 'PROFESSIONAL_LICENSE'
  | 'GOVERNMENT'
  | 'LEGAL'
  | 'EMPLOYMENT'
  | 'TRAINING'
  | 'SKILL'
  | 'OTHER';

export type CertificateStatus = 'VALID' | 'REVOKED' | 'EXPIRED' | 'AMENDED';

export type FrameStyle = 'royal' | 'cyber' | 'minimal' | 'hologram';

export interface Certificate {
  _id?: string;
  certId: string;
  title: string;
  category: CertificateCategory;
  subcategory?: string;
  holderName: string;
  holderEmail: string;
  holderDid?: string;
  issuerName: string;
  issuerOrgId?: string;
  issuerWallet?: string;
  description?: string;
  issueDate: string;
  expiryDate: string;
  grade?: string;
  attributes?: Record<string, string>;
  documentHash: string;
  status: CertificateStatus;
  version?: number;
  txHash?: string;
  blockNumber?: number;
  gasUsed?: string;
  onChainAnchored?: boolean;
  merkleRoot?: string;
  merkleProof?: string[];
  revocationReason?: string;
  revokedAt?: string;
  revokedBy?: string;
  qrDataUri?: string;
  verificationUrl?: string;
  frameStyle?: FrameStyle;
  createdAt?: string;
}

export interface VerificationChecks {
  hashIntegrity: boolean;
  blockchainConfirmed: boolean;
  issuerVerified: boolean;
  notRevoked: boolean;
  notExpired: boolean;
}

export interface VerificationResponse {
  success: boolean;
  status: 'VALID' | 'REVOKED' | 'EXPIRED' | 'INVALID' | 'NOT_FOUND';
  message?: string;
  certificate?: Certificate;
  checks?: VerificationChecks;
  blockchain?: {
    txHash?: string;
    blockNumber?: number;
    gasUsed?: string;
    merkleRoot?: string;
    onChain?: boolean;
  };
}

export interface BlockchainTransaction {
  _id?: string;
  txHash: string;
  blockNumber: number;
  from?: string;
  to?: string;
  method: string;
  certId?: string;
  merkleRoot?: string;
  gasUsed: string;
  status: string;
  timestamp: string;
}

export interface Organization {
  _id?: string;
  orgId: string;
  name: string;
  licenseNumber: string;
  category: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  adminEmail: string;
  walletAddress?: string;
  isAuthorizedOnChain?: boolean;
  authorizedSignatories?: { name: string; title: string; email: string }[];
  totalIssued?: number;
}

export interface Telemetry {
  blockNumber: number;
  gasPrice: string;
  network: string;
  status: string;
  contractAddress: string;
}

export interface ZkpPayload {
  type: string;
  credentialId: string;
  issuer: string;
  merkleRootAnchor: string;
  txHash?: string;
  disclosedClaims: Record<string, any>;
  hiddenCommitments: Record<string, string>;
  identityKnowledgeProof: any;
  rangeProof?: any;
  zkpVerificationEngine: string;
  zeroPiiExposed: boolean;
  generatedAt?: string;
}
