import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getCertificates,
  issueCertificate,
  bulkIssueCertificates,
  revokeCertificate,
  amendCertificate,
  renewCertificate,
  getOrganizations,
  updateOrgStatus,
  getAllUsers,
  getTemplates,
  createTemplate,
  downloadCertificatePdf,
  downloadVaultZip,
  createSharingLink,
} from '../services/api';
import { Certificate, Organization, User, CertificateCategory, FrameStyle } from '../types';

interface Props {
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenQr: (cert: Certificate) => void;
  onOpenStudio: (certId: string) => void;
  onOpenZkp: (certId: string) => void;
  onOpenVerify: (certId: string) => void;
}

export const WorkspacePage: React.FC<Props> = ({
  onNotify,
  onOpenQr,
  onOpenStudio,
  onOpenZkp,
  onOpenVerify,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'certs' | 'issue' | 'bulk' | 'templates' | 'orgs' | 'users'>('certs');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Issuance form states
  const [issueTitle, setIssueTitle] = useState('');
  const [issueCategory, setIssueCategory] = useState<CertificateCategory>('EDUCATION');
  const [issueHolderName, setIssueHolderName] = useState('');
  const [issueHolderEmail, setIssueHolderEmail] = useState('');
  const [issueGrade, setIssueGrade] = useState('');
  const [issueExpiry, setIssueExpiry] = useState('PERMANENT');
  const [issueFrameStyle, setIssueFrameStyle] = useState<FrameStyle>('royal');
  const [issueFile, setIssueFile] = useState<File | null>(null);

  // Bulk issuance
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkResult, setBulkResult] = useState<any>(null);

  // Modals
  const [revokeModalCert, setRevokeModalCert] = useState<Certificate | null>(null);
  const [revokeReason, setRevokeReason] = useState('');

  const [amendModalCert, setAmendModalCert] = useState<Certificate | null>(null);
  const [amendTitle, setAmendTitle] = useState('');
  const [amendHolder, setAmendHolder] = useState('');
  const [amendGrade, setAmendGrade] = useState('');
  const [amendReason, setAmendReason] = useState('');

  const [renewModalCert, setRenewModalCert] = useState<Certificate | null>(null);
  const [renewDate, setRenewDate] = useState('2032-12-31');

  const [shareModalCert, setShareModalCert] = useState<Certificate | null>(null);
  const [sharePassword, setSharePassword] = useState('');
  const [shareDays, setShareDays] = useState(7);
  const [shareUrlResult, setShareUrlResult] = useState('');

  // Load Data
  const loadData = async () => {
    setLoading(true);
    try {
      const certs = await getCertificates();
      setCertificates(certs);

      if (user?.role === 'ADMIN') {
        const [orgs, usrs] = await Promise.all([getOrganizations(), getAllUsers()]);
        setOrganizations(orgs);
        if (usrs.success) setUsersList(usrs.users);
      }

      if (user?.role === 'ISSUER' || user?.role === 'ADMIN') {
        const tmpls = await getTemplates();
        setTemplates(tmpls);
      }
    } catch (e: any) {
      onNotify('Failed to fetch workspace records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handle Single Issuance
  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle || !issueHolderName || !issueHolderEmail) {
      return onNotify('Please fill in title, holder name, and email', 'error');
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', issueTitle);
      formData.append('category', issueCategory);
      formData.append('holderName', issueHolderName);
      formData.append('holderEmail', issueHolderEmail);
      formData.append('grade', issueGrade);
      formData.append('expiryDate', issueExpiry);
      formData.append('frameStyle', issueFrameStyle);
      if (issueFile) {
        formData.append('document', issueFile);
      }

      const cert = await issueCertificate(formData);
      onNotify(`Certificate ${cert.certId} successfully issued and anchored on-chain!`, 'success');
      setIssueTitle('');
      setIssueHolderName('');
      setIssueHolderEmail('');
      setIssueGrade('');
      setIssueFile(null);
      setActiveTab('certs');
      loadData();
    } catch (err: any) {
      onNotify(err.message || 'Issuance failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle Bulk Issuance
  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkFile) return onNotify('Please select a CSV or XLSX spreadsheet', 'error');
    setLoading(true);
    try {
      const res = await bulkIssueCertificates(bulkFile);
      if (res.success) {
        setBulkResult(res);
        onNotify(`Batch completed: ${res.job.successfulCount} certificates anchored!`, 'success');
        loadData();
      }
    } catch (err: any) {
      onNotify(err.message || 'Bulk issuance failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Sample CSV template download
  const downloadSampleCsv = () => {
    const csvContent = `data:text/csv;charset=utf-8,title,holderName,holderEmail,category,grade,issueDate,expiryDate
B.Sc. in Computer Science,Alex Chen,alex@example.com,EDUCATION,First Class Distinction,2026-06-15,PERMANENT
Master of Cloud Architecture,Sara Al-Mansoor,sara@example.com,EDUCATION,3.92 GPA,2026-06-15,PERMANENT
Certified Cybersecurity Auditor,David Miller,david@example.com,PROFESSIONAL_LICENSE,Senior Level,2026-05-01,2029-05-01`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'CertiChain_Bulk_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify('Sample bulk template downloaded', 'info');
  };

  // Revocation Confirm
  const handleConfirmRevoke = async () => {
    if (!revokeModalCert || !revokeReason.trim()) {
      return onNotify('Revocation reason is required', 'error');
    }
    setLoading(true);
    try {
      await revokeCertificate(revokeModalCert.certId, revokeReason);
      onNotify(`Certificate ${revokeModalCert.certId} has been revoked on blockchain.`, 'success');
      setRevokeModalCert(null);
      setRevokeReason('');
      loadData();
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Amendment Confirm
  const handleConfirmAmend = async () => {
    if (!amendModalCert || !amendReason.trim()) {
      return onNotify('Amendment explanation reason is required', 'error');
    }
    setLoading(true);
    try {
      await amendCertificate({
        certId: amendModalCert.certId,
        title: amendTitle || undefined,
        holderName: amendHolder || undefined,
        grade: amendGrade || undefined,
        amendmentReason: amendReason,
      });
      onNotify(`Certificate ${amendModalCert.certId} amended to new version.`, 'success');
      setAmendModalCert(null);
      loadData();
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Renewal Confirm
  const handleConfirmRenew = async () => {
    if (!renewModalCert) return;
    setLoading(true);
    try {
      await renewCertificate(renewModalCert.certId, renewDate);
      onNotify(`Certificate renewed until ${renewDate}`, 'success');
      setRenewModalCert(null);
      loadData();
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Share Link Confirm
  const handleGenerateShare = async () => {
    if (!shareModalCert) return;
    setLoading(true);
    try {
      const res = await createSharingLink(shareModalCert.certId, shareDays, sharePassword || undefined);
      if (res.success) {
        setShareUrlResult(res.shareUrl);
        onNotify('Shareable verification link generated!', 'success');
      }
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Filtered certificates
  const filteredCerts = certificates.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.certId.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.holderName.toLowerCase().includes(q) ||
      c.issuerName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Role Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20 mb-2">
            <i className="fa-solid fa-user-shield"></i>
            <span>Role: {user?.role}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            {user?.role === 'ADMIN'
              ? 'Protocol Administration & Governance'
              : user?.role === 'ISSUER'
              ? `${user.orgName || 'Organization'} Issuance Workspace`
              : `${user?.name || 'Holder'} Digital Certificate Vault`}
          </h2>
          <p className="text-xs text-slate-500">
            {user?.role === 'HOLDER'
              ? 'Manage and selectively share your blockchain-anchored verifiable credentials.'
              : 'Issue, manage, and verify credentials across the EVM cryptographic network.'}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          {user?.role === 'HOLDER' && (
            <button
              onClick={downloadVaultZip}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center gap-1.5 shadow"
            >
              <i className="fa-solid fa-file-zipper"></i> Download All as ZIP
            </button>
          )}

          {user?.role === 'ISSUER' && (
            <button
              onClick={() => setActiveTab('issue')}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <i className="fa-solid fa-plus"></i> Issue Certificate
            </button>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab('certs')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'certs'
              ? 'border-emerald-500 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <i className="fa-solid fa-certificate"></i>
          {user?.role === 'HOLDER' ? 'My Credentials Vault' : 'Issued Certificates'} ({certificates.length})
        </button>

        {(user?.role === 'ISSUER' || user?.role === 'ADMIN') && (
          <>
            <button
              onClick={() => setActiveTab('issue')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'issue'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-signature"></i> Issue Single
            </button>
            <button
              onClick={() => setActiveTab('bulk')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'bulk'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-file-excel"></i> Bulk Issuance (Merkle)
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'templates'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-layer-group"></i> Templates
            </button>
          </>
        )}

        {user?.role === 'ADMIN' && (
          <>
            <button
              onClick={() => setActiveTab('orgs')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'orgs'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-building-columns"></i> Organizations ({organizations.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'users'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-users"></i> Users ({usersList.length})
            </button>
          </>
        )}
      </div>

      {/* TAB 1: CERTIFICATES TABLE / VAULT GRID */}
      {activeTab === 'certs' && (
        <div className="space-y-4">
          {/* Search bar */}
          <div className="flex justify-between items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-xs"></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, title, holder, or issuer..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
              />
            </div>
            <span className="text-xs font-mono text-slate-500">{filteredCerts.length} credentials</span>
          </div>

          {filteredCerts.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-3xl border border-slate-200 text-slate-400">
              <i className="fa-solid fa-folder-open text-3xl mb-2"></i>
              <div className="text-sm font-semibold">No certificates found</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCerts.map((c) => (
                <div
                  key={c.certId}
                  className={`glass-panel p-5 rounded-2xl border transition-all hover-lift space-y-4 flex flex-col justify-between ${
                    c.status === 'VALID'
                      ? 'border-slate-200 hover:border-emerald-400'
                      : 'border-red-200 bg-red-50/20 hover:border-red-400'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {c.certId}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          c.status === 'VALID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{c.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Holder: <strong className="text-slate-700">{c.holderName}</strong>
                      </p>
                    </div>

                    <div className="text-[11px] text-slate-500 space-y-0.5">
                      <div>Issuer: {c.issuerName}</div>
                      <div>Valid Until: {c.expiryDate}</div>
                      {c.grade && <div>Grade: <span className="font-semibold text-indigo-600">{c.grade}</span></div>}
                      {c.version && c.version > 1 && (
                        <div className="text-purple-600 font-semibold">Version {c.version} (Amended)</div>
                      )}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5 text-xs">
                    <button
                      onClick={() => onOpenQr(c)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                      title="Show QR Code"
                    >
                      <i className="fa-solid fa-qrcode mr-1"></i> QR
                    </button>
                    <button
                      onClick={() => downloadCertificatePdf(c.certId)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold transition"
                      title="Download PDF"
                    >
                      <i className="fa-solid fa-file-pdf mr-1 text-red-500"></i> PDF
                    </button>
                    <button
                      onClick={() => onOpenStudio(c.certId)}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition"
                      title="Open Frame Studio"
                    >
                      <i className="fa-solid fa-wand-magic-sparkles"></i>
                    </button>
                    <button
                      onClick={() => onOpenZkp(c.certId)}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 transition"
                      title="ZKP Selective Disclosure"
                    >
                      <i className="fa-solid fa-user-secret"></i>
                    </button>
                    <button
                      onClick={() => setShareModalCert(c)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-700 transition"
                      title="Share Link"
                    >
                      <i className="fa-solid fa-share-nodes"></i>
                    </button>

                    {/* Issuer/Admin lifecycle actions */}
                    {(user?.role === 'ISSUER' || user?.role === 'ADMIN') && c.status === 'VALID' && (
                      <>
                        <button
                          onClick={() => {
                            setAmendModalCert(c);
                            setAmendTitle(c.title);
                            setAmendHolder(c.holderName);
                            setAmendGrade(c.grade || '');
                          }}
                          className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px]"
                          title="Amend Record"
                        >
                          Amend
                        </button>
                        <button
                          onClick={() => setRenewModalCert(c)}
                          className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-[10px]"
                          title="Renew Validity"
                        >
                          Renew
                        </button>
                        <button
                          onClick={() => setRevokeModalCert(c)}
                          className="px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-600 text-[10px] ml-auto font-bold"
                          title="Revoke Certificate"
                        >
                          Revoke
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ISSUE SINGLE CERTIFICATE */}
      {activeTab === 'issue' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl max-w-3xl mx-auto space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-xl font-bold text-slate-800">Issue New Digital Credential</h3>
            <p className="text-xs text-slate-500 mt-1">
              Validates record, calculates SHA-256 digest, encrypts document via AES-256-GCM, and anchors to Ethereum.
            </p>
          </div>

          <form onSubmit={handleIssueSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Credential Title *</label>
                <input
                  type="text"
                  required
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  placeholder="e.g. Bachelor of Computer Science"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Credential Category *</label>
                <select
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value as CertificateCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                >
                  <option value="EDUCATION">Academic / Education</option>
                  <option value="PROFESSIONAL_LICENSE">Professional License</option>
                  <option value="GOVERNMENT">Government Credential</option>
                  <option value="LEGAL">Legal Document</option>
                  <option value="EMPLOYMENT">Employment Certificate</option>
                  <option value="TRAINING">Training / Workshop</option>
                  <option value="SKILL">Skill Badge</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Holder Full Name *</label>
                <input
                  type="text"
                  required
                  value={issueHolderName}
                  onChange={(e) => setIssueHolderName(e.target.value)}
                  placeholder="e.g. Jane Customer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Holder Email Address *</label>
                <input
                  type="email"
                  required
                  value={issueHolderEmail}
                  onChange={(e) => setIssueHolderEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Grade / Distinction / Score</label>
                <input
                  type="text"
                  value={issueGrade}
                  onChange={(e) => setIssueGrade(e.target.value)}
                  placeholder="e.g. 3.96 GPA / Summa Cum Laude"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry Date</label>
                <input
                  type="text"
                  value={issueExpiry}
                  onChange={(e) => setIssueExpiry(e.target.value)}
                  placeholder="PERMANENT or YYYY-MM-DD"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Frame Style</label>
                <select
                  value={issueFrameStyle}
                  onChange={(e) => setIssueFrameStyle(e.target.value as FrameStyle)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
                >
                  <option value="royal">Royal Gold Embossed</option>
                  <option value="cyber">Cyber Security Dark</option>
                  <option value="minimal">Swiss Minimalist</option>
                  <option value="hologram">Quantum Holographic</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Optional Document File Attachment (PDF, PNG, JPG)
              </label>
              <input
                type="file"
                onChange={(e) => setIssueFile(e.target.files ? e.target.files[0] : null)}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                If omitted, CertiChain will cryptographically seal structured JSON metadata.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/25 mt-4 flex items-center justify-center disabled:opacity-50"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i> Anchoring on Ethereum Smart Contract...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-stamp mr-2"></i> Sign & Issue to Blockchain
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: BULK ISSUANCE (MERKLE BATCH) */}
      {activeTab === 'bulk' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6 max-w-3xl mx-auto">
          <div className="flex justify-between items-start border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Bulk Certificate Batch Issuance</h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload hundreds of credentials in one spreadsheet. Anchors a single Merkle Tree Root on-chain.
              </p>
            </div>
            <button
              onClick={downloadSampleCsv}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-download"></i> Sample CSV
            </button>
          </div>

          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50 theme-subsurface">
              <input
                type="file"
                accept=".csv, .xlsx, .xls"
                onChange={(e) => setBulkFile(e.target.files ? e.target.files[0] : null)}
                className="hidden"
              />
              <i className="fa-solid fa-file-excel text-4xl text-emerald-600 mb-2"></i>
              <span className="text-xs font-bold text-slate-700">Choose CSV or Excel Spreadsheet</span>
              {bulkFile && (
                <span className="text-xs font-mono text-emerald-600 mt-2 font-bold">Selected: {bulkFile.name}</span>
              )}
            </label>

            <button
              type="submit"
              disabled={loading || !bulkFile}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center disabled:opacity-50"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i> Building Merkle Tree & Anchoring Root...
                </>
              ) : (
                'Process Batch & Anchor Merkle Root'
              )}
            </button>
          </form>

          {bulkResult && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2 text-xs">
              <div className="font-bold text-emerald-800 flex items-center gap-2">
                <i className="fa-solid fa-circle-check text-emerald-600"></i> Batch Issuance Successful
              </div>
              <div className="font-mono text-slate-700">
                Processed {bulkResult.job.successfulCount} credentials with 0 errors.
              </div>
              <div className="font-mono text-[11px] text-slate-600 break-all">
                Merkle Root: {bulkResult.merkleRoot}
              </div>
              <div className="font-mono text-[11px] text-cyan-700 break-all">
                Ethereum TX: {bulkResult.txHash}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Reusable Certificate Templates</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {templates.map((t) => (
              <div key={t.templateId} className="glass-panel p-5 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-bold text-slate-800">{t.name}</h4>
                  <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded">{t.category}</span>
                </div>
                <p className="text-xs text-slate-500">{t.titlePlaceholder}</p>
                <div className="text-[11px] font-semibold text-amber-600">Frame: {t.frameStyle}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ORGANIZATIONS (ADMIN) */}
      {activeTab === 'orgs' && user?.role === 'ADMIN' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Organization Onboarding & Approvals</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-100 theme-subsurface border-b border-slate-200 font-mono text-slate-600">
                <tr>
                  <th className="p-3">Org Name</th>
                  <th className="p-3">License #</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Admin Email</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {organizations.map((org) => (
                  <tr key={org.orgId} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-800">{org.name}</td>
                    <td className="p-3 font-mono">{org.licenseNumber}</td>
                    <td className="p-3">{org.category}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          org.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : org.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">{org.adminEmail}</td>
                    <td className="p-3 text-right space-x-1.5">
                      {org.status === 'PENDING' && (
                        <button
                          onClick={async () => {
                            await updateOrgStatus(org.orgId, 'APPROVED');
                            onNotify(`Approved ${org.name}!`, 'success');
                            loadData();
                          }}
                          className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px]"
                        >
                          Approve
                        </button>
                      )}
                      {org.status === 'APPROVED' && (
                        <button
                          onClick={async () => {
                            await updateOrgStatus(org.orgId, 'SUSPENDED');
                            onNotify(`Suspended ${org.name}`, 'info');
                            loadData();
                          }}
                          className="px-2 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700 text-[11px]"
                        >
                          Suspend
                        </button>
                      )}
                      {org.status === 'SUSPENDED' && (
                        <button
                          onClick={async () => {
                            await updateOrgStatus(org.orgId, 'APPROVED');
                            onNotify(`Reinstated ${org.name}`, 'success');
                            loadData();
                          }}
                          className="px-2 py-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[11px]"
                        >
                          Reinstate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: USERS AUDIT (ADMIN) */}
      {activeTab === 'users' && user?.role === 'ADMIN' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-slate-800">System Users Directory</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 theme-subsurface border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">User ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Decentralized ID (DID)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.userId} className="hover:bg-slate-50">
                    <td className="p-3 font-bold">{u.userId}</td>
                    <td className="p-3 font-sans font-semibold">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-[11px] text-slate-500 truncate max-w-[180px]" title={u.did || ''}>
                      {u.did || 'did:certichain:generated'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Revocation Reason Modal */}
      {revokeModalCert && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white theme-surface rounded-3xl shadow-2xl p-6 max-w-md w-full relative border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-red-600 flex items-center gap-2">
              <i className="fa-solid fa-triangle-exclamation"></i> Revoke Certificate {revokeModalCert.certId}
            </h3>
            <p className="text-xs text-slate-500">
              Revocation is recorded permanently on the blockchain smart contract and marks this credential invalid across all public verification checks.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Revocation Reason *</label>
              <textarea
                rows={3}
                required
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="e.g. Failure to comply with licensure requirements..."
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-red-500 bg-white theme-surface"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRevokeModalCert(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                disabled={loading}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow"
              >
                {loading ? 'Submitting to Blockchain...' : 'Confirm Revocation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Amendment Versioning Modal */}
      {amendModalCert && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white theme-surface rounded-3xl shadow-2xl p-6 max-w-md w-full relative border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-pen-to-square text-indigo-600"></i> Amend Credential Record
            </h3>
            <p className="text-xs text-slate-500">
              Preserves the original version in audit history and increments version to v{(amendModalCert.version || 1) + 1}.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={amendTitle}
                  onChange={(e) => setAmendTitle(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white theme-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Holder Name</label>
                <input
                  type="text"
                  value={amendHolder}
                  onChange={(e) => setAmendHolder(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white theme-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Grade</label>
                <input
                  type="text"
                  value={amendGrade}
                  onChange={(e) => setAmendGrade(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white theme-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amendment Reason *</label>
                <input
                  type="text"
                  required
                  value={amendReason}
                  onChange={(e) => setAmendReason(e.target.value)}
                  placeholder="e.g. Corrected spelling of recipient name"
                  className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white theme-surface"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setAmendModalCert(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAmend}
                disabled={loading}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow"
              >
                Save New Version
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Renewal Modal */}
      {renewModalCert && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white theme-surface rounded-3xl shadow-2xl p-6 max-w-md w-full relative border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-arrows-rotate text-emerald-600"></i> Renew Certificate Validity
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">New Expiry Date</label>
              <input
                type="text"
                value={renewDate}
                onChange={(e) => setRenewDate(e.target.value)}
                placeholder="YYYY-MM-DD"
                className="w-full p-2 rounded-xl border border-slate-300 font-mono text-xs bg-white theme-surface"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRenewModalCert(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRenew}
                disabled={loading}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
              >
                Confirm Renewal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shareable Link Modal */}
      {shareModalCert && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white theme-surface rounded-3xl shadow-2xl p-6 max-w-md w-full relative border border-slate-200 space-y-4">
            <button
              onClick={() => {
                setShareModalCert(null);
                setShareUrlResult('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-share-nodes text-cyan-600"></i> Secure Sharing Link
            </h3>
            <p className="text-xs text-slate-500">
              Generate a time-limited verification link with optional password protection.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expiration (Days)</label>
                <select
                  value={shareDays}
                  onChange={(e) => setShareDays(Number(e.target.value))}
                  className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white theme-surface"
                >
                  <option value={1}>1 Day</option>
                  <option value={7}>7 Days</option>
                  <option value={30}>30 Days</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Optional Password</label>
                <input
                  type="password"
                  value={sharePassword}
                  onChange={(e) => setSharePassword(e.target.value)}
                  placeholder="Leave blank for open link"
                  className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white theme-surface"
                />
              </div>

              <button
                onClick={handleGenerateShare}
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow"
              >
                Generate Link
              </button>

              {shareUrlResult && (
                <div className="p-3 bg-cyan-50 border border-cyan-200 rounded-xl space-y-1">
                  <div className="text-[11px] font-bold text-cyan-900">Your Shareable Verification URL:</div>
                  <div className="text-xs font-mono text-cyan-700 break-all">{shareUrlResult}</div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(shareUrlResult);
                      onNotify('Share URL copied to clipboard!', 'success');
                    }}
                    className="text-xs font-bold text-cyan-800 hover:underline pt-1 block"
                  >
                    Copy Link to Clipboard →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
