import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
import { Certificate } from '../models/Certificate.js';
import { CertificateTemplate } from '../models/CertificateTemplate.js';
import { CertificateEvent } from '../models/CertificateEvent.js';
import { Transaction } from '../models/Transaction.js';
import { generateKeyPair, computeSha256 } from '../services/cryptoService.js';
import QRCode from 'qrcode';

export const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has records, skipping seed.');
      return;
    }

    console.log('Seeding initial CertiChain records into database...');

    // 1. Seed Users
    const adminKey = generateKeyPair();
    const govKey = generateKeyPair();
    const mitKey = generateKeyPair();
    const janeKey = generateKeyPair();
    const arjunKey = generateKeyPair();

    await User.create([
      {
        userId: 'u_admin',
        name: 'Protocol Governance Admin',
        email: 'admin@certichain.org',
        password: 'password123',
        role: 'ADMIN',
        isVerified: true,
        did: adminKey.did,
        walletAddress: adminKey.address,
      },
      {
        userId: 'u_iss1',
        name: 'Demo Government',
        email: 'gov@demo.org',
        password: 'password123',
        role: 'ISSUER',
        orgId: 'org_gov',
        orgName: 'Demo Government',
        licenseNumber: 'GOV-88392',
        isVerified: true,
        did: govKey.did,
        walletAddress: govKey.address,
      },
      {
        userId: 'u_iss2',
        name: 'MIT Technology Institute',
        email: 'mit@edu.org',
        password: 'password123',
        role: 'ISSUER',
        orgId: 'org_mit',
        orgName: 'MIT Technology Institute',
        licenseNumber: 'EDU-90411',
        isVerified: true,
        did: mitKey.did,
        walletAddress: mitKey.address,
      },
      {
        userId: 'u_cus1',
        name: 'Jane Customer',
        email: 'jane@example.com',
        password: 'password123',
        role: 'HOLDER',
        isVerified: true,
        did: janeKey.did,
        walletAddress: janeKey.address,
      },
      {
        userId: 'u_cus2',
        name: 'Arjun Mehta',
        email: 'arjun@example.com',
        password: 'password123',
        role: 'HOLDER',
        isVerified: true,
        did: arjunKey.did,
        walletAddress: arjunKey.address,
      },
    ]);

    // 2. Seed Organizations
    await Organization.create([
      {
        orgId: 'org_gov',
        name: 'Demo Government',
        licenseNumber: 'GOV-88392',
        category: 'GOVERNMENT',
        status: 'APPROVED',
        adminEmail: 'gov@demo.org',
        walletAddress: govKey.address,
        isAuthorizedOnChain: true,
        authorizedSignatories: [{ name: 'Sec. Elena Rostova', title: 'Director of Licensure', email: 'elena@demo.gov' }],
      },
      {
        orgId: 'org_mit',
        name: 'MIT Technology Institute',
        licenseNumber: 'EDU-90411',
        category: 'EDUCATION',
        status: 'APPROVED',
        adminEmail: 'mit@edu.org',
        walletAddress: mitKey.address,
        isAuthorizedOnChain: true,
        authorizedSignatories: [{ name: 'Prof. Harold Finch', title: 'Dean of Computing', email: 'finch@mit.edu' }],
      },
      {
        orgId: 'org_stanford',
        name: 'Stanford Global Academy',
        licenseNumber: 'EDU-77491',
        category: 'EDUCATION',
        status: 'PENDING',
        adminEmail: 'admissions@stanford-global.edu',
        description: 'Global continuing education consortium.',
      },
    ]);

    // 3. Seed Certificates
    const certsData = [
      {
        certId: 'CERT-DEMO-001',
        title: 'Professional Engineering License',
        category: 'PROFESSIONAL_LICENSE',
        holderName: 'Jane Customer',
        holderEmail: 'jane@example.com',
        issuerName: 'Demo Government',
        issuerOrgId: 'org_gov',
        grade: 'Class-A Senior Charter',
        documentHash: '8f12a3b907c1e4d3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9',
        status: 'VALID',
        issueDate: '2026-05-15',
        expiryDate: '2030-05-15',
        txHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
        blockNumber: 14209,
        frameStyle: 'royal',
      },
      {
        certId: 'CERT-MIT-882',
        title: 'M.Sc. in Cryptography & Distributed Systems',
        category: 'EDUCATION',
        holderName: 'Jane Customer',
        holderEmail: 'jane@example.com',
        issuerName: 'MIT Technology Institute',
        issuerOrgId: 'org_mit',
        grade: '3.96 / 4.00 Summa Cum Laude',
        documentHash: '4c91e5f023b8a1d7c6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3',
        status: 'VALID',
        issueDate: '2026-06-01',
        expiryDate: 'PERMANENT',
        txHash: '0x3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e',
        blockNumber: 14212,
        frameStyle: 'cyber',
      },
      {
        certId: 'CERT-GOV-409',
        title: 'National Digital Identity & Tax Clearance',
        category: 'GOVERNMENT',
        holderName: 'Arjun Mehta',
        holderEmail: 'arjun@example.com',
        issuerName: 'Demo Government',
        issuerOrgId: 'org_gov',
        grade: 'Tier-1 Verified Citizen',
        documentHash: '7d33b2a190e8f7c6d5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2',
        status: 'VALID',
        issueDate: '2026-04-10',
        expiryDate: '2028-04-10',
        txHash: '0x7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d',
        blockNumber: 14210,
        frameStyle: 'minimal',
      },
      {
        certId: 'CERT-REV-990',
        title: 'Interim Financial Auditor Permit',
        category: 'PROFESSIONAL_LICENSE',
        holderName: 'Jane Customer',
        holderEmail: 'jane@example.com',
        issuerName: 'Demo Government',
        issuerOrgId: 'org_gov',
        grade: 'Provisional Charter',
        documentHash: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
        status: 'REVOKED',
        issueDate: '2025-11-20',
        expiryDate: '2026-11-20',
        txHash: '0x5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f',
        blockNumber: 14214,
        revocationReason: 'License holder failed required bi-annual anti-money laundering compliance re-certification.',
        revokedAt: new Date('2026-06-05T14:22:10Z'),
        revokedBy: 'Demo Government Audit Bureau',
        frameStyle: 'hologram',
      },
    ];

    for (const c of certsData) {
      const verifyUrl = `${process.env.APP_URL || 'http://localhost:5173'}/#verify?id=${c.certId}`;
      const qrDataUri = await QRCode.toDataURL(verifyUrl, { margin: 1, width: 250 });

      await Certificate.create({
        ...c,
        onChainAnchored: true,
        gasUsed: '68,112',
        qrDataUri,
        verificationUrl: verifyUrl,
      });

      // Event
      await CertificateEvent.create({
        eventId: `evt_${Date.now()}_${c.certId}`,
        certId: c.certId,
        eventType: c.status === 'REVOKED' ? 'REVOKED' : 'ISSUED',
        actor: c.issuerName,
        actorRole: 'ISSUER',
        description: c.status === 'REVOKED' ? `Revoked: ${c.revocationReason}` : `Certificate officially issued and anchored`,
        txHash: c.txHash,
        timestamp: new Date(c.issueDate),
      });
    }

    // 4. Seed Transactions
    await Transaction.create([
      {
        blockNumber: 14214,
        txHash: '0x5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f',
        method: 'revokeCertificate',
        certId: 'CERT-REV-990',
        gasUsed: '42,810',
        status: 'CONFIRMED',
      },
      {
        blockNumber: 14212,
        txHash: '0x3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e',
        method: 'issueCertificate',
        certId: 'CERT-MIT-882',
        gasUsed: '68,450',
        status: 'CONFIRMED',
      },
      {
        blockNumber: 14210,
        txHash: '0x7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d',
        method: 'issueCertificate',
        certId: 'CERT-GOV-409',
        gasUsed: '67,920',
        status: 'CONFIRMED',
      },
      {
        blockNumber: 14209,
        txHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
        method: 'issueCertificate',
        certId: 'CERT-DEMO-001',
        gasUsed: '68,112',
        status: 'CONFIRMED',
      },
    ]);

    // 5. Seed Templates
    await CertificateTemplate.create([
      {
        templateId: 'tmpl_eng_license',
        name: 'Professional Engineering License',
        category: 'PROFESSIONAL_LICENSE',
        orgId: 'org_gov',
        orgName: 'Demo Government',
        frameStyle: 'royal',
        titlePlaceholder: 'Professional Engineering License',
      },
      {
        templateId: 'tmpl_academic_msc',
        name: 'Academic Degree Diploma',
        category: 'EDUCATION',
        orgId: 'org_mit',
        orgName: 'MIT Technology Institute',
        frameStyle: 'cyber',
        titlePlaceholder: 'Master of Science Diploma',
      },
      {
        templateId: 'tmpl_tax_clearance',
        name: 'Tax Clearance & Citizen Standing',
        category: 'GOVERNMENT',
        orgId: 'org_gov',
        orgName: 'Demo Government',
        frameStyle: 'minimal',
        titlePlaceholder: 'National Verification Record',
      },
    ]);

    console.log('Database seeding successfully completed!');
  } catch (err) {
    console.error('Error seeding database:', err);
  }
};
