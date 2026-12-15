import axios from 'axios';
import {
  Certificate,
  VerificationResponse,
  BlockchainTransaction,
  Organization,
  Telemetry,
  ZkpPayload,
  User,
} from '../types';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
});

// Interceptor to attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('certichain_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password });
  return res.data;
};

export const registerUser = async (data: any) => {
  const res = await api.post('/auth/register', data);
  return res.data;
};

export const quickDemoLogin = async (role: 'ADMIN' | 'ISSUER' | 'HOLDER') => {
  const res = await api.get(`/auth/demo/${role}`);
  return res.data;
};

export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data;
};

export const getAllUsers = async () => {
  const res = await api.get('/auth/users');
  return res.data;
};

// Certificates
export const getCertificates = async (): Promise<Certificate[]> => {
  const res = await api.get('/certificates');
  return res.data.certificates || [];
};

export const getCertificateById = async (id: string): Promise<Certificate> => {
  const res = await api.get(`/certificates/${id}`);
  return res.data.certificate;
};

export const getCertificateTimeline = async (id: string) => {
  const res = await api.get(`/certificates/${id}/timeline`);
  return res.data;
};

export const issueCertificate = async (formData: FormData): Promise<Certificate> => {
  const res = await api.post('/certificates/issue', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.certificate;
};

export const bulkIssueCertificates = async (file: File): Promise<any> => {
  const formData = new FormData();
  formData.append('spreadsheet', file);
  const res = await api.post('/certificates/bulk', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const verifyCertificate = async (data: {
  certId?: string;
  hash?: string;
  document?: File;
  queryType?: string;
}): Promise<VerificationResponse> => {
  if (data.document) {
    const formData = new FormData();
    formData.append('document', data.document);
    formData.append('queryType', 'FILE_UPLOAD');
    const res = await api.post('/certificates/verify', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  }
  const res = await api.post('/certificates/verify', data);
  return res.data;
};

export const revokeCertificate = async (certId: string, reason: string) => {
  const res = await api.post('/certificates/revoke', { certId, reason });
  return res.data;
};

export const amendCertificate = async (data: {
  certId: string;
  title?: string;
  holderName?: string;
  grade?: string;
  amendmentReason: string;
}) => {
  const res = await api.post('/certificates/amend', data);
  return res.data;
};

export const renewCertificate = async (certId: string, newExpiryDate: string, reason?: string) => {
  const res = await api.post('/certificates/renew', { certId, newExpiryDate, renewalReason: reason });
  return res.data;
};

// Templates
export const getTemplates = async () => {
  const res = await api.get('/certificates/templates');
  return res.data.templates || [];
};

export const createTemplate = async (templateData: any) => {
  const res = await api.post('/certificates/templates', templateData);
  return res.data.template;
};

// Zero-Knowledge Proofs
export const generateZkp = async (params: {
  certId: string;
  discloseTitle: boolean;
  discloseHolder: boolean;
  discloseEmail: boolean;
  discloseGrade: boolean;
  minGradeThreshold?: string;
}): Promise<{ success: boolean; zkpPayload: ZkpPayload }> => {
  const res = await api.post('/zkp/generate', params);
  return res.data;
};

export const verifyZkp = async (proofToken: string | ZkpPayload) => {
  const res = await api.post('/zkp/verify', { proofToken });
  return res.data;
};

// Organizations
export const getOrganizations = async (): Promise<Organization[]> => {
  const res = await api.get('/organizations');
  return res.data.organizations || [];
};

export const updateOrgStatus = async (orgId: string, status: string, rejectionReason?: string) => {
  const res = await api.post('/organizations/status', { orgId, status, rejectionReason });
  return res.data;
};

// Ledger & Telemetry
export const getTransactions = async (): Promise<BlockchainTransaction[]> => {
  const res = await api.get('/ledger/transactions');
  return res.data.transactions || [];
};

export const getTelemetry = async (): Promise<Telemetry> => {
  const res = await api.get('/ledger/telemetry');
  return res.data.telemetry;
};

// Analytics
export const getSystemAnalytics = async () => {
  const res = await api.get('/analytics');
  return res.data.analytics;
};

// Export & Sharing
export const downloadCertificatePdf = (certId: string) => {
  window.open(`${API_BASE}/export/certificate/${certId}/pdf`, '_blank');
};

export const downloadVerificationReport = (certId: string) => {
  window.open(`${API_BASE}/export/certificate/${certId}/report`, '_blank');
};

export const downloadVaultZip = async () => {
  window.open(`${API_BASE}/export/vault/zip`, '_blank');
};

export const createSharingLink = async (certId: string, expiryDays: number = 7, password?: string) => {
  const res = await api.post('/export/share', { certId, expiryDays, password });
  return res.data;
};
