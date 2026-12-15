import React, { useState, useEffect } from 'react';

interface Props {
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const HashLabPage: React.FC<Props> = ({ onNotify }) => {
  const [inputText, setInputText] = useState('CertiChain Blockchain Certificate Verification 2026');
  const [textHash, setTextHash] = useState('');

  // Avalanche comparison inputs
  const [avalancheInputA, setAvalancheInputA] = useState('CertiChain');
  const [avalancheInputB, setAvalancheInputB] = useState('CertiChain.');
  const [avalancheHashA, setAvalancheHashA] = useState('');
  const [avalancheHashB, setAvalancheHashB] = useState('');

  // Hash comparison / Tamper check
  const [hash1, setHash1] = useState('');
  const [hash2, setHash2] = useState('');

  // File hash
  const [fileHash, setFileHash] = useState('');
  const [fileName, setFileName] = useState('');

  // Helper to hash string using Web Crypto
  const computeHash = async (str: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  useEffect(() => {
    computeHash(inputText).then(setTextHash);
  }, [inputText]);

  useEffect(() => {
    computeHash(avalancheInputA).then(setAvalancheHashA);
  }, [avalancheInputA]);

  useEffect(() => {
    computeHash(avalancheInputB).then(setAvalancheHashB);
  }, [avalancheInputB]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      setFileHash(hex);
      onNotify(`Computed SHA-256 for ${file.name}!`, 'success');
    } catch (err: any) {
      onNotify('Failed to hash file', 'error');
    }
  };

  // Compare bit differences
  const calculateBitDifference = (hA: string, hB: string) => {
    if (hA.length !== 64 || hB.length !== 64) return { bitDiff: 0, percentage: 0 };
    let diff = 0;
    for (let i = 0; i < 64; i += 2) {
      const byteA = parseInt(hA.substr(i, 2), 16);
      const byteB = parseInt(hB.substr(i, 2), 16);
      let xor = byteA ^ byteB;
      while (xor > 0) {
        diff += xor & 1;
        xor >>= 1;
      }
    }
    return { bitDiff: diff, percentage: Math.round((diff / 256) * 100) };
  };

  const avalancheDiff = calculateBitDifference(avalancheHashA, avalancheHashB);
  const hashesMatch = hash1.trim() && hash2.trim() && hash1.trim().toLowerCase() === hash2.trim().toLowerCase();

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-2 bg-indigo-500/10 text-indigo-600 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-indigo-500/20">
          <i className="fa-solid fa-flask-vial"></i>
          <span>Interactive Cryptographic Verification Laboratory</span>
        </div>
        <h2 className="text-3xl font-extrabold text-slate-800">SHA-256 Hash Laboratory</h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Explore the mathematical foundation of blockchain integrity. Inspect the avalanche effect, tamper detection,
          and file digests.
        </p>
      </div>

      {/* 1. Live Text-to-SHA-256 Engine */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-keyboard text-indigo-600"></i> Real-Time Text-to-SHA-256
          </h3>
          <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Browser Web Crypto • 256-bit Digest
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Input Text String</label>
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-sans text-sm focus:outline-none focus:border-indigo-500 bg-white theme-surface"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Computed SHA-256 Digest (64 Hex Characters)</label>
          <div className="p-3 bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl border border-slate-800 break-all select-all flex items-center justify-between">
            <span>{textHash}</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(textHash);
                onNotify('Hash copied!', 'success');
              }}
              className="ml-2 text-slate-400 hover:text-white text-xs"
              title="Copy"
            >
              <i className="fa-regular fa-copy"></i>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Avalanche Effect Demonstration */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-tornado text-amber-500"></i> Avalanche Effect Demonstration
            </h3>
            <p className="text-xs text-slate-500">
              Notice how altering even a single period or character scrambles approximately 50% of all output bits.
            </p>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold font-mono text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              {avalancheDiff.bitDiff} / 256 Bits Changed ({avalancheDiff.percentage}%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">Message A</label>
            <input
              type="text"
              value={avalancheInputA}
              onChange={(e) => setAvalancheInputA(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono text-xs bg-white theme-surface"
            />
            <div className="p-2.5 bg-slate-900 text-slate-200 font-mono text-[11px] rounded-xl border border-slate-800 break-all">
              {avalancheHashA}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">Message B (Modified by 1 character)</label>
            <input
              type="text"
              value={avalancheInputB}
              onChange={(e) => setAvalancheInputB(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono text-xs bg-white theme-surface"
            />
            <div className="p-2.5 bg-slate-900 text-amber-300 font-mono text-[11px] rounded-xl border border-slate-800 break-all">
              {avalancheHashB}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Drag-and-Drop Document File Hasher */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <i className="fa-solid fa-file-shield text-emerald-600"></i> Document File Digest Engine
        </h3>
        <p className="text-xs text-slate-500">
          Upload any file (PDF, Diploma, Transcript) to compute its exact cryptographic footprint without sending the file across any network.
        </p>

        <label className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50 theme-subsurface">
          <input type="file" onChange={handleFileUpload} className="hidden" />
          <i className="fa-solid fa-file-lines text-3xl text-indigo-500 mb-2"></i>
          <span className="text-xs font-bold text-slate-700">Select file to calculate SHA-256</span>
          {fileName && <span className="text-xs text-indigo-600 font-mono mt-1">File: {fileName}</span>}
        </label>

        {fileHash && (
          <div className="p-3 bg-slate-950 text-cyan-400 font-mono text-xs rounded-xl border border-slate-800 break-all select-all flex items-center justify-between">
            <span>{fileHash}</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(fileHash);
                onNotify('File hash copied!', 'success');
              }}
              className="ml-2 text-slate-400 hover:text-white"
            >
              <i className="fa-regular fa-copy"></i>
            </button>
          </div>
        )}
      </div>

      {/* 4. Compare Two Hashes (Tamper Detection) */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <i className="fa-solid fa-code-compare text-cyan-600"></i> Tamper Detection Comparator
        </h3>
        <p className="text-xs text-slate-500">
          Paste the original registered hash and the suspect document hash to detect any unauthorized modification.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Original Registered Hash</label>
            <input
              type="text"
              value={hash1}
              onChange={(e) => setHash1(e.target.value)}
              placeholder="Paste original SHA-256..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono text-xs bg-white theme-surface"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Suspect Document Hash</label>
            <input
              type="text"
              value={hash2}
              onChange={(e) => setHash2(e.target.value)}
              placeholder="Paste verification SHA-256..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono text-xs bg-white theme-surface"
            />
          </div>
        </div>

        {hash1 && hash2 && (
          <div
            className={`p-4 rounded-xl border font-semibold text-xs flex items-center space-x-2 ${
              hashesMatch
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            <i
              className={`fa-solid ${
                hashesMatch ? 'fa-circle-check text-emerald-600' : 'fa-circle-xmark text-red-600'
              } text-lg`}
            ></i>
            <span>
              {hashesMatch
                ? 'MATCH CONFIRMED: Cryptographic digests are 100% identical. Document has not been tampered with.'
                : 'INTEGRITY BREACH DETECTED: Hashes do NOT match. Document content has been modified or forged.'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
