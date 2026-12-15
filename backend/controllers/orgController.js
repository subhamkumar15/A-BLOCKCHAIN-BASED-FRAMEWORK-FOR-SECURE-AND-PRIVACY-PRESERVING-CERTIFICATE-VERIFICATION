import { Organization } from '../models/Organization.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { getContract } from '../config/blockchain.js';

export const getOrganizations = async (req, res) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    res.json({ success: true, count: orgs.length, organizations: orgs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateOrgStatus = async (req, res) => {
  try {
    const { orgId, status, rejectionReason } = req.body;
    const org = await Organization.findOne({ orgId });
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    org.status = status;
    if (status === 'APPROVED') {
      org.approvedAt = new Date();
      org.approvedBy = req.user.name;

      // Update associated admin user
      await User.updateMany({ email: org.adminEmail }, { isVerified: true });

      // If smart contract is available, register issuer on-chain
      const contract = getContract();
      if (contract && org.walletAddress) {
        try {
          const tx = await contract.registerIssuer(
            org.walletAddress,
            org.name,
            org.licenseNumber
          );
          await tx.wait();
          org.isAuthorizedOnChain = true;
        } catch (e) {
          console.warn('Smart contract issuer registration note:', e.message);
        }
      }
    } else if (status === 'REJECTED') {
      org.rejectionReason = rejectionReason;
    } else if (status === 'SUSPENDED') {
      await User.updateMany({ email: org.adminEmail }, { isVerified: false });
    }

    await org.save();

    await AuditLog.create({
      logId: `audit_${Date.now()}`,
      userId: req.user.userId,
      userEmail: req.user.email,
      userRole: req.user.role,
      action: `ORG_STATUS_${status}`,
      details: { orgId: org.orgId, orgName: org.name, reason: rejectionReason },
    });

    res.json({ success: true, message: `Organization status updated to ${status}`, organization: org });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const addSignatory = async (req, res) => {
  try {
    const { orgId, name, title, email, publicKey } = req.body;
    const org = await Organization.findOne({ orgId });
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    org.authorizedSignatories.push({ name, title, email, publicKey });
    await org.save();

    res.json({ success: true, message: 'Signatory added successfully', organization: org });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
