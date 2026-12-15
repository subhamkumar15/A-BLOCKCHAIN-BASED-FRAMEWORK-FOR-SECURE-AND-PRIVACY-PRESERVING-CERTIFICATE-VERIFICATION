import React, { useState, useEffect } from 'react';
import { getCertificates, generateZkp } from '../services/api';
import { Certificate, ZkpPayload } from '../types';

interface Props {
  initialCertId?: string;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onSendToVerifier: (zkpToken: string) => void;
}

export const ZkpPage: React.FC<Props> = ({ initialCertId, onNotify, onSendToVerifier }) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCertId, setSelectedCertId] = useState<string>(initialCertId || 'CERT-DEMO-001');

  // Disclosure switches
  const [discloseTitle, setDiscloseTitle] = useState(true);
  const [discloseHolder, setDiscloseHolder] = useState(false);
  const [discloseEmail, setDiscloseEmail] = useState(false);
  const [discloseGrade, setDiscloseGrade] = useState(false);
  const [enableThreshold, setEnableThreshold] = useState(false);
  const [thresholdValue, setThresholdValue] = useState('3.5');

  const [zkpPayload, setZkpPayload] = useState<ZkpPayload | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const certs = await getCertificates();
        setCertificates(certs);
        if (initialCertId) {
          setSelectedCertId(initialCertId);
        } else if (certs.length > 0) {
          setSelectedCertId(certs[0].certId);
        }
      } catch (e) {
        // fallback
      }
    };
    fetchCerts();
  }, [initialCertId]);

  // Recalculate ZKP proof when parameters change
  useEffect(() => {
    if (!selectedCertId) return;

    const runGenerate = async () => {
      setGenerating(true);
      try {
        const res = await generateZkp({
          certId: selectedCertId,
          discloseTitle,
          discloseHolder,
          discloseEmail,
          discloseGrade,
          minGradeThreshold: enableThreshold ? thresholdValue : undefined,
        });
        if (res.success && res.zkpPayload) {
          setZkpPayload(res.zkpPayload);
        }
      } catch (err: any) {
        console.warn('Failed to generate ZKP payload:', err.message);
      } finally {
        setGenerating(false);
      }
    };

    runGenerate();
  }, [selectedCertId, discloseTitle, discloseHolder, discloseEmail, discloseGrade, enableThreshold, thresholdValue]);

  const copyProof = () => {
    if (!zkpPayload) return;
    navigator.clipboard.writeText(JSON.stringify(zkpPayload, null, 2));
    onNotify('Zero-Knowledge Proof token copied to clipboard!', 'success');
  };

  const handleSendToVerifier = () => {
    if (!zkpPayload) return;
    onSendToVerifier(JSON.stringify(zkpPayload, null, 2));
    onNotify('Transferred ZKP Token to Public Verification Engine!', 'info');
  };

  const selectedCert =
    certificates.find((c) => c.certId === selectedCertId) || certificates[0];

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-2 bg-purple-500/10 text-purple-600 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-purple-500/20">
          <i className="fa-solid fa-user-secret"></i>
          <span>W3C Verifiable Credentials & zk-SNARK Selective Disclosure</span>
        </div>
        <h2 className="text-3xl font-extrabold text-slate-800">Zero-Knowledge Privacy Engine</h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Prove specific claims (e.g. credential validity, passing grades, or standing) without revealing your identity,
          email, or private attributes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 shadow-xl space-y-6">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-sliders text-purple-600"></i> Proof Configuration
            </h3>

            {/* Select Certificate */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Target Certificate
              </label>
              <select
                value={selectedCertId}
                onChange={(e) => setSelectedCertId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-purple-500 bg-white theme-surface"
              >
                {certificates.map((c) => (
                  <option key={c.certId} value={c.certId}>
                    {c.certId} – {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Disclosure Toggles */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Selective Disclosure Toggles
              </label>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 theme-subsurface border border-slate-200">
                <div>
                  <div className="text-xs font-semibold text-slate-800">Disclose Credential Title</div>
                  <div className="text-[11px] text-slate-500">Share what degree or license this is</div>
                </div>
                <input
                  type="checkbox"
                  checked={discloseTitle}
                  onChange={(e) => setDiscloseTitle(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 theme-subsurface border border-slate-200">
                <div>
                  <div className="text-xs font-semibold text-slate-800">Disclose Holder Legal Name</div>
                  <div className="text-[11px] text-purple-600 font-medium">Keep unchecked for anonymous proof</div>
                </div>
                <input
                  type="checkbox"
                  checked={discloseHolder}
                  onChange={(e) => setDiscloseHolder(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 theme-subsurface border border-slate-200">
                <div>
                  <div className="text-xs font-semibold text-slate-800">Disclose Holder Email</div>
                  <div className="text-[11px] text-purple-600 font-medium">Keep unchecked for zero PII</div>
                </div>
                <input
                  type="checkbox"
                  checked={discloseEmail}
                  onChange={(e) => setDiscloseEmail(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 theme-subsurface border border-slate-200">
                <div>
                  <div className="text-xs font-semibold text-slate-800">Disclose Exact Grade / Score</div>
                  <div className="text-[11px] text-slate-500">Reveal actual distinction or score</div>
                </div>
                <input
                  type="checkbox"
                  checked={discloseGrade}
                  onChange={(e) => setDiscloseGrade(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Threshold Predicate Proof Toggle */}
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-800">Zero-Knowledge Range Proof</div>
                  <div className="text-[10px] text-slate-500">Prove GPA &gt;= threshold without revealing score</div>
                </div>
                <input
                  type="checkbox"
                  checked={enableThreshold}
                  onChange={(e) => setEnableThreshold(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                />
              </div>

              {enableThreshold && (
                <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 space-y-2">
                  <label className="block text-[11px] font-bold text-purple-900">Minimum Threshold Predicate</label>
                  <input
                    type="number"
                    step="0.1"
                    value={thresholdValue}
                    onChange={(e) => setThresholdValue(e.target.value)}
                    placeholder="3.5"
                    className="w-full px-3 py-1.5 rounded-lg border border-purple-300 text-xs font-mono focus:outline-none focus:border-purple-600"
                  />
                  <span className="text-[10px] text-purple-700 block">
                    Mathematical proof proves Grade &gt;= {thresholdValue} via Pedersen bit commitments.
                  </span>
                </div>
              )}
            </div>

            {/* Privacy Score Callout */}
            <div className="bg-purple-950 text-purple-200 p-4 rounded-2xl border border-purple-800 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5">
                  <i className="fa-solid fa-shield-cat text-purple-400"></i> Privacy Rating:
                </span>
                <span className="font-mono text-emerald-400 font-bold">
                  {!discloseHolder && !discloseEmail ? '100% Zero-PII' : 'Selective'}
                </span>
              </div>
              <p className="text-[11px] text-purple-300">
                {!discloseHolder && !discloseEmail
                  ? 'Zero Personally Identifiable Information is included in this proof token. Verifier can mathematically verify credential existence and validity without knowing who you are.'
                  : 'Selected attributes will be disclosed in plaintext.'}
              </p>
            </div>
          </div>
        </div>

        {/* Proof Output Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <i className="fa-solid fa-code text-purple-600"></i> Generated ZKP Proof Payload
                </h3>
                <span className="text-[11px] font-mono text-slate-500">
                  {generating ? 'Recalculating Schnorr proof...' : 'Fiat-Shamir Non-Interactive ZKP Ready'}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={copyProof}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition flex items-center gap-1.5"
                >
                  <i className="fa-regular fa-copy"></i> Copy Token
                </button>
                <button
                  onClick={handleSendToVerifier}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow"
                >
                  <i className="fa-solid fa-paper-plane"></i> Send to Verifier
                </button>
              </div>
            </div>

            {/* Payload Code Block */}
            <div className="bg-slate-950 text-slate-100 p-4 rounded-2xl font-mono text-xs overflow-x-auto max-h-[500px] border border-slate-800 shadow-inner custom-scrollbar">
              <pre>{zkpPayload ? JSON.stringify(zkpPayload, null, 2) : '// Generating mathematical ZKP token...'}</pre>
            </div>

            <div className="text-[11px] text-slate-500 space-y-1">
              <div>
                <strong>How it works:</strong> The verifier executes a Schnorr Fiat-Shamir non-interactive challenge check
                on the elliptic curve scalar field, verifying proof consistency against the registered Merkle root
                anchored on Ethereum.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
