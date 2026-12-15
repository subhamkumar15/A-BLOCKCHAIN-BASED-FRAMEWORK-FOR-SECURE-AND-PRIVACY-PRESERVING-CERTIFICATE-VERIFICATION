import React, { useState, useEffect, useRef } from 'react';
import { getCertificates, downloadCertificatePdf } from '../services/api';
import { Certificate, FrameStyle } from '../types';
import html2canvas from 'html2canvas';

interface Props {
  initialCertId?: string;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const FrameStudioPage: React.FC<Props> = ({ initialCertId, onNotify }) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCertId, setSelectedCertId] = useState<string>(initialCertId || 'CERT-DEMO-001');
  const [frameStyle, setFrameStyle] = useState<FrameStyle>('royal');
  const [exporting, setExporting] = useState(false);
  const certFrameRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const certs = await getCertificates();
        setCertificates(certs);
        if (initialCertId) {
          setSelectedCertId(initialCertId);
          const found = certs.find((c) => c.certId === initialCertId);
          if (found && found.frameStyle) {
            setFrameStyle(found.frameStyle);
          }
        } else if (certs.length > 0) {
          setSelectedCertId(certs[0].certId);
        }
      } catch (e) {
        // fallback
      }
    };
    fetchCerts();
  }, [initialCertId]);

  const currentCert =
    certificates.find((c) => c.certId === selectedCertId) ||
    certificates[0] || {
      certId: 'CERT-DEMO-001',
      title: 'Professional Engineering License',
      category: 'PROFESSIONAL_LICENSE',
      holderName: 'Jane Customer',
      holderEmail: 'jane@example.com',
      issuerName: 'Demo Government',
      grade: 'Class-A Senior Charter',
      issueDate: '2026-05-15',
      expiryDate: '2030-05-15',
      documentHash: '8f12a3b907c1e4d3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9',
      status: 'VALID',
      txHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
    };

  const exportPng = async () => {
    if (!certFrameRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(certFrameRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${currentCert.certId}_${frameStyle}_Certificate.png`;
      a.click();
      onNotify(`Exported high-definition PNG diploma for ${currentCert.certId}!`, 'success');
    } catch (e: any) {
      onNotify('Failed to render PNG export', 'error');
    } finally {
      setExporting(false);
    }
  };

  const exportPdf = () => {
    downloadCertificatePdf(currentCert.certId);
    onNotify(`Downloading official certificate PDF for ${currentCert.certId}`, 'info');
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 text-amber-600 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-amber-500/20 mb-2">
            <i className="fa-solid fa-award text-amber-500"></i>
            <span>Visual Framing & Export Studio</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800">Certificate Frame Studio</h2>
          <p className="text-xs text-slate-500">
            Preview and render high-resolution diplomas in 4 aesthetic styles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={exportPdf}
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition flex items-center gap-1.5"
          >
            <i className="fa-solid fa-file-pdf text-red-500"></i> Export PDF
          </button>
          <button
            onClick={exportPng}
            disabled={exporting}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
          >
            {exporting ? (
              <i className="fa-solid fa-spinner fa-spin mr-1"></i>
            ) : (
              <i className="fa-solid fa-camera mr-1"></i>
            )}
            Download High-Res PNG
          </button>
        </div>
      </div>

      {/* Control Bar: Select Certificate and Style */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Select Certificate Record
            </label>
            <select
              value={selectedCertId}
              onChange={(e) => setSelectedCertId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-amber-500 bg-white theme-surface min-w-[240px]"
            >
              {certificates.map((c) => (
                <option key={c.certId} value={c.certId}>
                  {c.certId} – {c.title} ({c.holderName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Frame Aesthetic Style
            </label>
            <div className="flex rounded-xl bg-slate-100 theme-subsurface p-1 gap-1">
              <button
                onClick={() => setFrameStyle('royal')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  frameStyle === 'royal' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                👑 Royal Gold
              </button>
              <button
                onClick={() => setFrameStyle('cyber')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  frameStyle === 'cyber' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ⚡ Cyber Dark
              </button>
              <button
                onClick={() => setFrameStyle('minimal')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  frameStyle === 'minimal' ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🏛️ Swiss Minimal
              </button>
              <button
                onClick={() => setFrameStyle('hologram')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  frameStyle === 'hologram' ? 'bg-purple-600 text-white shadow' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ✨ Quantum Holo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Frame Preview Canvas Container */}
      <div className="overflow-x-auto py-4">
        <div className="min-w-[780px] max-w-4xl mx-auto">
          <div
            ref={certFrameRef}
            className={`p-10 rounded-3xl relative overflow-hidden transition-all duration-300 cert-frame-${frameStyle}`}
          >
            {/* Holographic foil overlay if hologram style */}
            {frameStyle === 'hologram' && (
              <div className="absolute inset-0 pointer-events-none holo-foil opacity-30"></div>
            )}

            {/* Inner Border Layout */}
            <div
              className={`p-8 rounded-2xl border ${
                frameStyle === 'royal'
                  ? 'border-amber-400/80 bg-white/70'
                  : frameStyle === 'cyber'
                  ? 'border-emerald-500/40 bg-slate-950/70'
                  : frameStyle === 'minimal'
                  ? 'border-slate-900 bg-white'
                  : 'border-purple-400/50 bg-slate-900/80'
              } flex flex-col justify-between space-y-8 relative z-10 backdrop-blur-sm`}
            >
              {/* Certificate Header Banner */}
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg ${
                      frameStyle === 'royal'
                        ? 'bg-amber-500 text-slate-950'
                        : frameStyle === 'cyber'
                        ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                        : frameStyle === 'minimal'
                        ? 'bg-slate-900 text-white'
                        : 'bg-purple-600 text-white shadow-purple-600/30'
                    }`}
                  >
                    <i className="fa-solid fa-award"></i>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest font-extrabold opacity-70">
                      Decentralized Protocol Credential
                    </span>
                    <h3 className="text-xl font-black tracking-tight">{currentCert.issuerName}</h3>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full border border-current opacity-80">
                    {currentCert.certId}
                  </span>
                  <div className="text-[10px] font-mono mt-1 opacity-60">Status: {currentCert.status}</div>
                </div>
              </div>

              {/* Certificate Body Title & Holder */}
              <div className="text-center py-4 space-y-3">
                <div className="text-xs uppercase tracking-widest font-semibold opacity-60">
                  This is officially conferred upon
                </div>
                <div
                  className={`text-4xl font-black tracking-tight ${
                    frameStyle === 'royal'
                      ? 'text-amber-900 font-serif'
                      : frameStyle === 'cyber'
                      ? 'text-emerald-400 font-mono'
                      : frameStyle === 'minimal'
                      ? 'text-slate-900 font-sans'
                      : 'text-purple-300'
                  }`}
                >
                  {currentCert.holderName}
                </div>
                <p className="text-xs max-w-lg mx-auto opacity-75">
                  for fulfilling all designated requirements, professional competencies, and standards for the attainment of
                </p>
                <div className="text-2xl font-black mt-2">{currentCert.title}</div>
                {currentCert.grade && (
                  <div className="text-sm font-semibold opacity-90 inline-block px-4 py-1 rounded-full border border-current">
                    Distinction: {currentCert.grade}
                  </div>
                )}
              </div>

              {/* Certificate Footer: Hashes, QR, Signatures */}
              <div className="pt-6 border-t border-current/20 grid grid-cols-12 gap-4 items-end">
                {/* Cryptographic Proof Details */}
                <div className="col-span-8 space-y-1 text-[11px] font-mono opacity-80">
                  <div>
                    Issue Date: <strong className="opacity-100">{currentCert.issueDate}</strong> | Valid Until:{' '}
                    <strong className="opacity-100">{currentCert.expiryDate}</strong>
                  </div>
                  <div className="truncate">
                    SHA-256 Digest:{' '}
                    <span className="text-[10px] opacity-90">{currentCert.documentHash}</span>
                  </div>
                  <div className="truncate">
                    On-Chain Tx:{' '}
                    <span className="text-[10px] opacity-90">
                      {currentCert.txHash || '0x_simulated_evm_anchor'}
                    </span>
                  </div>
                  <div className="pt-2 text-[9px] opacity-60">
                    Anchored via CertiChain EVM Solidity Smart Contract • Verified Tamper-Proof
                  </div>
                </div>

                {/* QR Code and Seal */}
                <div className="col-span-4 flex justify-end items-center space-x-3">
                  {currentCert.qrDataUri ? (
                    <div className="bg-white p-1 rounded-xl shadow-md border border-slate-200">
                      <img src={currentCert.qrDataUri} alt="Verification QR" className="w-20 h-20" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 bg-slate-200 rounded-xl flex items-center justify-center text-[10px]">
                      QR Seal
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
