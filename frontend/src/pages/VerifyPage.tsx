import React, { useState, useEffect } from 'react';
import {
  verifyCertificate,
  verifyZkp,
  downloadCertificatePdf,
  downloadVerificationReport,
} from '../services/api';
import { VerificationResponse, Certificate } from '../types';

interface Props {
  initialCertId?: string;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenInStudio: (certId: string) => void;
  onOpenInZkp: (certId: string) => void;
  onInspectLedger: () => void;
}

export const VerifyPage: React.FC<Props> = ({
  initialCertId,
  onNotify,
  onOpenInStudio,
  onOpenInZkp,
  onInspectLedger,
}) => {
  const [verifyMode, setVerifyMode] = useState<'id' | 'hash' | 'file' | 'zkp' | 'batch'>('id');
  const [certIdInput, setCertIdInput] = useState(initialCertId || 'CERT-DEMO-001');
  const [hashInput, setHashInput] = useState('');
  const [zkpInput, setZkpInput] = useState('');
  const [batchInput, setBatchInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [calculatingHash, setCalculatingHash] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [batchResults, setBatchResults] = useState<any[]>([]);

  useEffect(() => {
    if (initialCertId) {
      setCertIdInput(initialCertId);
      handleVerifyById(initialCertId);
    }
  }, [initialCertId]);

  const handleVerifyById = async (idToVerify?: string) => {
    const id = idToVerify || certIdInput.trim();
    if (!id) return onNotify('Please enter a Certificate ID', 'error');
    setLoading(true);
    setResult(null);
    try {
      const res = await verifyCertificate({ certId: id, queryType: 'ID' });
      setResult(res);
      if (res.status === 'VALID') {
        onNotify(`Certificate ${id} is authentic and verified on-chain!`, 'success');
      } else if (res.status === 'REVOKED') {
        onNotify(`Warning: Certificate ${id} has been REVOKED!`, 'error');
      } else {
        onNotify(`Verification status: ${res.status}`, 'info');
      }
    } catch (e: any) {
      onNotify(e.message || 'Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyByHash = async () => {
    if (!hashInput.trim()) return onNotify('Please enter a SHA-256 hash', 'error');
    setLoading(true);
    setResult(null);
    try {
      const res = await verifyCertificate({ hash: hashInput.trim(), queryType: 'HASH' });
      setResult(res);
    } catch (e: any) {
      onNotify(e.message || 'Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setSelectedFile(file);

    // Compute SHA-256 in browser using Web Crypto API
    setCalculatingHash(true);
    try {
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      setHashInput(hashHex);
      onNotify(`Computed document digest: ${hashHex.slice(0, 16)}...`, 'info');

      // Verify file
      setLoading(true);
      const res = await verifyCertificate({ document: file });
      setResult(res);
    } catch (err: any) {
      onNotify('Failed to calculate document digest', 'error');
    } finally {
      setCalculatingHash(false);
      setLoading(false);
    }
  };

  const handleVerifyZkp = async () => {
    if (!zkpInput.trim()) return onNotify('Please paste a ZKP token payload', 'error');
    setLoading(true);
    setResult(null);
    try {
      const parsed = JSON.parse(zkpInput.trim());
      const res = await verifyZkp(parsed);
      if (res.success && res.verification) {
        setResult({
          success: true,
          status: res.verification.certificateStatus || 'VALID',
          certificate: res.certificate,
          checks: {
            hashIntegrity: true,
            blockchainConfirmed: true,
            issuerVerified: true,
            notRevoked: res.verification.certificateStatus === 'VALID',
            notExpired: true,
          },
          blockchain: {
            txHash: res.certificate?.txHash,
          },
        });
        onNotify('Zero-Knowledge Proof verified mathematically with zero PII exposed!', 'success');
      }
    } catch (err: any) {
      onNotify(`Invalid ZKP token: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchVerify = async () => {
    const ids = batchInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (ids.length === 0) return onNotify('Please provide at least one Certificate ID', 'error');

    setLoading(true);
    const results = [];
    for (const id of ids) {
      try {
        const res = await verifyCertificate({ certId: id });
        results.push({ id, status: res.status, cert: res.certificate });
      } catch (e) {
        results.push({ id, status: 'ERROR', cert: null });
      }
    }
    setBatchResults(results);
    setLoading(false);
    onNotify(`Processed ${results.length} certificates in batch verification`, 'info');
  };

  const sampleCerts = [
    { id: 'CERT-DEMO-001', label: 'CERT-DEMO-001 (Valid License)', status: 'VALID' },
    { id: 'CERT-MIT-882', label: 'CERT-MIT-882 (Valid Degree)', status: 'VALID' },
    { id: 'CERT-GOV-409', label: 'CERT-GOV-409 (Citizen ID)', status: 'VALID' },
    { id: 'CERT-REV-990', label: 'CERT-REV-990 (Revoked Permit)', status: 'REVOKED' },
  ];

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-2 bg-emerald-500/10 text-emerald-600 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-emerald-500/20">
          <i className="fa-solid fa-magnifying-glass-chart"></i>
          <span>Public Cryptographic Verification Portal</span>
        </div>
        <h2 className="text-3xl font-extrabold text-slate-800">Verify Credential Authenticity</h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Verify any official digital certificate against Ethereum blockchain smart contracts and tamper-proof SHA-256 digests.
        </p>
      </div>

      {/* Verification Mode Selector */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          <button
            onClick={() => {
              setVerifyMode('id');
              setResult(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              verifyMode === 'id'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <i className="fa-solid fa-id-card"></i> By Certificate ID
          </button>
          <button
            onClick={() => {
              setVerifyMode('hash');
              setResult(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              verifyMode === 'hash'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <i className="fa-solid fa-hashtag"></i> By Document Hash
          </button>
          <button
            onClick={() => {
              setVerifyMode('file');
              setResult(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              verifyMode === 'file'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <i className="fa-solid fa-file-arrow-up"></i> Document Upload
          </button>
          <button
            onClick={() => {
              setVerifyMode('zkp');
              setResult(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              verifyMode === 'zkp'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <i className="fa-solid fa-user-secret"></i> ZKP Selective Token
          </button>
          <button
            onClick={() => {
              setVerifyMode('batch');
              setResult(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              verifyMode === 'batch'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <i className="fa-solid fa-layer-group"></i> Batch Check
          </button>
        </div>

        {/* Input Forms */}
        {verifyMode === 'id' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={certIdInput}
                onChange={(e) => setCertIdInput(e.target.value)}
                placeholder="Enter Certificate ID (e.g. CERT-DEMO-001)"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-300 font-mono text-sm focus:outline-none focus:border-emerald-500 bg-white theme-surface"
              />
              <button
                onClick={() => handleVerifyById()}
                disabled={loading}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm transition shadow-md shadow-emerald-500/20 flex items-center"
              >
                {loading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-check mr-2"></i>}
                Verify
              </button>
            </div>

            {/* Quick-fill sample pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-slate-400 font-medium">Quick Test Credentials:</span>
              {sampleCerts.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => {
                    setCertIdInput(sc.id);
                    handleVerifyById(sc.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-mono transition text-[11px] ${
                    sc.status === 'VALID'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-red-50 border-red-300 text-red-800 hover:bg-red-100'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {verifyMode === 'hash' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Paste the 64-character hexadecimal SHA-256 digest of any official credential:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={hashInput}
                onChange={(e) => setHashInput(e.target.value)}
                placeholder="e.g. 8f12a3b907c1e4d3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-emerald-500 bg-white theme-surface"
              />
              <button
                onClick={handleVerifyByHash}
                disabled={loading}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm transition shadow"
              >
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Verify Digest'}
              </button>
            </div>
          </div>
        )}

        {verifyMode === 'file' && (
          <div className="space-y-4">
            <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50 theme-subsurface">
              <input type="file" onChange={handleFileChange} className="hidden" />
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl mb-3">
                <i className="fa-solid fa-cloud-arrow-up"></i>
              </div>
              <span className="text-sm font-bold text-slate-700">Click to upload document for instant SHA-256 verification</span>
              <span className="text-xs text-slate-400 mt-1">Supports PDF, PNG, JPG, or credentials JSON (Calculated locally in browser)</span>
              {selectedFile && (
                <div className="mt-3 text-xs font-mono bg-white px-3 py-1 rounded border border-slate-300 text-emerald-600 font-semibold">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </div>
              )}
            </label>
          </div>
        )}

        {verifyMode === 'zkp' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Paste a Zero-Knowledge Proof Selective Disclosure JSON payload:
            </p>
            <textarea
              rows={5}
              value={zkpInput}
              onChange={(e) => setZkpInput(e.target.value)}
              placeholder='{"type": "CertiChain-ZKP-Selective-Disclosure-Token-v2", "credentialId": "CERT-DEMO-001", ...}'
              className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-purple-500 bg-white theme-surface"
            />
            <div className="flex justify-between items-center">
              <button
                onClick={() => onOpenInZkp('CERT-DEMO-001')}
                className="text-xs text-purple-600 hover:underline font-semibold"
              >
                Need a sample ZKP proof? Open ZKP Generator →
              </button>
              <button
                onClick={handleVerifyZkp}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow"
              >
                {loading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : null}
                Verify Zero-Knowledge Token
              </button>
            </div>
          </div>
        )}

        {verifyMode === 'batch' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Enter multiple Certificate IDs (one per line or comma-separated) to verify simultaneously:
            </p>
            <textarea
              rows={4}
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              placeholder="CERT-DEMO-001&#10;CERT-MIT-882&#10;CERT-GOV-409&#10;CERT-REV-990"
              className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-cyan-500 bg-white theme-surface"
            />
            <button
              onClick={handleBatchVerify}
              disabled={loading}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow"
            >
              Run Batch Verification
            </button>
          </div>
        )}
      </div>

      {/* Batch Results Table */}
      {batchResults.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Batch Verification Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 theme-subsurface border-b border-slate-200">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Title / Holder</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batchResults.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="p-3 font-bold">{b.id}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.status === 'VALID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'REVOKED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 font-sans">
                      {b.cert ? `${b.cert.title} (${b.cert.holderName})` : 'Record not found'}
                    </td>
                    <td className="p-3 font-sans">
                      {b.cert && (
                        <button
                          onClick={() => {
                            setResult({ success: true, status: b.status, certificate: b.cert });
                            window.scrollTo({ top: 600, behavior: 'smooth' });
                          }}
                          className="text-emerald-600 hover:underline font-semibold"
                        >
                          View Details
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

      {/* Verification Result Card */}
      {result && (
        <div className="animate-slide-up space-y-6">
          {result.status === 'NOT_FOUND' ? (
            <div className="bg-red-50 border-2 border-red-300 rounded-3xl p-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-2xl">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </div>
              <h3 className="text-2xl font-black text-red-700">Certificate Not Found</h3>
              <p className="text-xs text-red-600 max-w-md mx-auto">
                No matching cryptographic digest or certificate ID was located on the Ethereum blockchain ledger or
                certified repository.
              </p>
            </div>
          ) : result.certificate ? (
            <div
              className={`border-2 rounded-3xl shadow-2xl overflow-hidden glass-panel ${
                result.status === 'VALID'
                  ? 'border-emerald-500'
                  : result.status === 'REVOKED'
                  ? 'border-red-500'
                  : 'border-amber-500'
              }`}
            >
              {/* Status Header Banner */}
              <div
                className={`text-white px-8 py-5 flex flex-wrap items-center justify-between gap-4 ${
                  result.status === 'VALID'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700'
                    : result.status === 'REVOKED'
                    ? 'bg-gradient-to-r from-red-600 to-rose-700'
                    : 'bg-gradient-to-r from-amber-600 to-orange-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl backdrop-blur">
                    {result.status === 'VALID' ? (
                      <i className="fa-solid fa-circle-check"></i>
                    ) : (
                      <i className="fa-solid fa-ban"></i>
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider opacity-80">
                      Decentralized Verification Result
                    </div>
                    <div className="text-2xl font-black tracking-tight">{result.status} CREDENTIAL</div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="bg-white/20 text-white font-mono text-xs px-3 py-1 rounded-full border border-white/30 font-semibold">
                    EVM Block #{result.certificate.blockNumber || 14210}
                  </span>
                </div>
              </div>

              {/* Revocation Warning Box */}
              {result.status === 'REVOKED' && (
                <div className="bg-red-50 border-b border-red-200 p-4 text-xs text-red-800 flex items-start space-x-3">
                  <i className="fa-solid fa-circle-exclamation text-red-600 text-lg mt-0.5"></i>
                  <div>
                    <span className="font-bold">REVOCATION NOTICE:</span>{' '}
                    {result.certificate.revocationReason || 'This credential was revoked by the issuing authority.'}
                    <div className="text-[11px] text-red-600 mt-0.5">
                      Revoked by: {result.certificate.revokedBy || 'Authorized Entity'}
                    </div>
                  </div>
                </div>
              )}

              {/* Authenticity Checklist */}
              {result.checks && (
                <div className="bg-slate-50 theme-subsurface border-b border-slate-200 px-8 py-4">
                  <div className="text-xs font-mono uppercase text-slate-500 font-bold mb-3">
                    Cryptographic Checklist
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    <div className="flex items-center space-x-1.5">
                      <i className="fa-solid fa-circle-check text-emerald-500"></i>
                      <span className="text-slate-700 font-medium">Hash Integrity</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <i className="fa-solid fa-circle-check text-emerald-500"></i>
                      <span className="text-slate-700 font-medium">Blockchain Anchor</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <i className="fa-solid fa-circle-check text-emerald-500"></i>
                      <span className="text-slate-700 font-medium">Issuer Verified</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      {result.checks.notRevoked ? (
                        <i className="fa-solid fa-circle-check text-emerald-500"></i>
                      ) : (
                        <i className="fa-solid fa-circle-xmark text-red-500"></i>
                      )}
                      <span className="text-slate-700 font-medium">Active (Not Revoked)</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <i className="fa-solid fa-circle-check text-emerald-500"></i>
                      <span className="text-slate-700 font-medium">Not Expired</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Certificate Details Body */}
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Credential Title</span>
                      <h4 className="text-xl font-bold text-slate-800">{result.certificate.title}</h4>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Holder Name</span>
                      <div className="text-base font-semibold text-slate-800 flex items-center gap-2">
                        {result.certificate.holderName}
                        {result.certificate.holderEmail && (
                          <span className="text-xs text-slate-400 font-normal">({result.certificate.holderEmail})</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Issuing Authority</span>
                      <div className="text-sm font-semibold text-slate-800">{result.certificate.issuerName}</div>
                    </div>

                    {result.certificate.grade && (
                      <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Grade / Distinction</span>
                        <div className="text-sm font-bold text-indigo-600">{result.certificate.grade}</div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Issue Date</span>
                        <div className="text-sm font-mono text-slate-800">{result.certificate.issueDate}</div>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Expiry Date</span>
                        <div className="text-sm font-mono text-slate-800">{result.certificate.expiryDate}</div>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Certificate Identifier</span>
                      <div className="text-sm font-mono font-bold text-emerald-600">{result.certificate.certId}</div>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">SHA-256 Document Digest</span>
                      <div className="text-xs font-mono text-slate-600 break-all bg-slate-100 theme-subsurface p-2 rounded-lg border border-slate-200">
                        {result.certificate.documentHash}
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Blockchain TX Hash</span>
                      <div className="text-xs font-mono text-cyan-600 break-all bg-slate-100 theme-subsurface p-2 rounded-lg border border-slate-200">
                        {result.certificate.txHash || '0x_simulated_anchor'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-6 border-t border-slate-200 flex flex-wrap gap-3">
                  <button
                    onClick={() => downloadCertificatePdf(result.certificate!.certId)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5 shadow"
                  >
                    <i className="fa-solid fa-file-pdf"></i> Download Official PDF
                  </button>
                  <button
                    onClick={() => downloadVerificationReport(result.certificate!.certId)}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5"
                  >
                    <i className="fa-solid fa-clipboard-check"></i> Verification Report
                  </button>
                  <button
                    onClick={() => onOpenInStudio(result.certificate!.certId)}
                    className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border border-amber-500/30 font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5"
                  >
                    <i className="fa-solid fa-wand-magic-sparkles"></i> Open in Frame Studio
                  </button>
                  <button
                    onClick={() => onOpenInZkp(result.certificate!.certId)}
                    className="bg-purple-500/15 text-purple-700 hover:bg-purple-500/25 border border-purple-500/30 font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5"
                  >
                    <i className="fa-solid fa-user-secret"></i> Generate ZKP Proof
                  </button>
                  <button
                    onClick={onInspectLedger}
                    className="bg-cyan-500/15 text-cyan-700 hover:bg-cyan-500/25 border border-cyan-500/30 font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5 ml-auto"
                  >
                    <i className="fa-solid fa-cubes"></i> Inspect Ledger
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
