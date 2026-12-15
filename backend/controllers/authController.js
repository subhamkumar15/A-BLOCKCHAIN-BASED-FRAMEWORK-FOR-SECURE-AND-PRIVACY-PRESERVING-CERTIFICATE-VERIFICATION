import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
import { AuditLog } from '../models/AuditLog.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { generateKeyPair } from '../services/cryptoService.js';
import crypto from 'crypto';

export const register = async (req, res) => {
  try {
    const { name, email, password, role, orgName, licenseNumber } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const keypair = generateKeyPair();
    const userId = `u_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    let orgId = null;
    let isVerified = role === 'HOLDER';

    if (role === 'ISSUER') {
      orgId = `org_${Date.now()}`;
      await Organization.create({
        orgId,
        name: orgName || name,
        licenseNumber: licenseNumber || `LIC-${Date.now().toString().slice(-6)}`,
        adminEmail: email.toLowerCase(),
        status: 'PENDING',
        walletAddress: keypair.address,
      });
    }

    const user = await User.create({
      userId,
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'HOLDER',
      orgId,
      orgName: orgName || null,
      licenseNumber: licenseNumber || null,
      isVerified,
      did: keypair.did,
      walletAddress: keypair.address,
    });

    await AuditLog.create({
      logId: `audit_${Date.now()}`,
      userId: user.userId,
      userEmail: user.email,
      userRole: user.role,
      action: 'USER_REGISTERED',
      details: { role: user.role, orgName: user.orgName },
      ipAddress: req.ip,
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        orgId: user.orgId,
        orgName: user.orgName,
        did: user.did,
        walletAddress: user.walletAddress,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    await AuditLog.create({
      logId: `audit_${Date.now()}`,
      userId: user.userId,
      userEmail: user.email,
      userRole: user.role,
      action: 'USER_LOGIN',
      ipAddress: req.ip,
    });

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        orgId: user.orgId,
        orgName: user.orgName,
        did: user.did,
        walletAddress: user.walletAddress,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const quickDemoLogin = async (req, res) => {
  try {
    const { role } = req.params; // 'ADMIN', 'ISSUER', 'HOLDER'
    const targetRole = role.toUpperCase();

    const user = await User.findOne({ role: targetRole });
    if (!user) {
      return res.status(404).json({ success: false, message: `No demo account found for role ${targetRole}` });
    }

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        orgId: user.orgId,
        orgName: user.orgName,
        did: user.did,
        walletAddress: user.walletAddress,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId }).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
