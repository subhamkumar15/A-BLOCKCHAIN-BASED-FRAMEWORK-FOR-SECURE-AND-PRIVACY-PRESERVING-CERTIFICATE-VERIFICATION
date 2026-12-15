import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSystemAnalytics, getTelemetry } from '../services/api';
import { Telemetry } from '../types';

interface Props {
  setActiveTab: (tab: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const OverviewPage: React.FC<Props> = ({ setActiveTab, onNotify }) => {
  const { demoLogin } = useAuth();
  const [activeWorkflowStage, setActiveWorkflowStage] = useState(0);
  const [analytics, setAnalytics] = useState<any>({
    totalIssued: 4,
    activeCerts: 3,
    revokedCerts: 1,
    totalVerified: 0,
    totalOrgs: 3,
    liveActivity: [],
  });
  const [telemetry, setTelemetry] = useState<Telemetry>({
    blockNumber: 14214,
    gasPrice: '14.2 Gwei',
    network: 'EVM Local Hardhat',
    status: 'Connected',
    contractAddress: '0x7F4e2A83C901b0fDe24329a1b918349293B2c8',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [a, t] = await Promise.all([getSystemAnalytics(), getTelemetry()]);
        if (a) setAnalytics(a);
        if (t) setTelemetry(t);
      } catch (e) {
        // use defaults
      }
    };
    fetchData();
  }, []);

  const workflowStages = [
    {
      title: '1. Document Ingestion & Hashing',
      icon: 'fa-file-shield',
      color: 'text-emerald-400',
      description:
        'Official documents (PDF, diplomas, credentials) are hashed locally using SHA-256. The plaintext payload never leaves the browser in unencrypted form, preventing any unauthorized eavesdropping.',
      tech: 'Web Crypto API • SHA-256 Digest',
    },
    {
      title: '2. AES-256-GCM Symmetric Encryption',
      icon: 'fa-lock',
      color: 'text-indigo-400',
      description:
        'Sensitive attributes and uploaded documents are encrypted off-chain using military-grade AES-256 in Galois/Counter Mode with authenticating MAC tags and randomized nonces.',
      tech: 'AES-256-GCM • 128-bit Auth Tag',
    },
    {
      title: '3. Merkle Leaf Construction',
      icon: 'fa-sitemap',
      color: 'text-cyan-400',
      description:
        'Individual document hashes and selective disclosure attributes are organized into cryptographic Merkle Trees. Batches of hundreds of credentials can be compacted into a single 32-byte root.',
      tech: 'Merkle Tree • O(log N) Membership Proof',
    },
    {
      title: '4. On-Chain Smart Contract Anchoring',
      icon: 'fa-cubes',
      color: 'text-amber-400',
      description:
        'Only the cryptographic SHA-256 hash, Merkle root, and issuing authority digital signature are permanently registered to the EVM blockchain smart contract. Zero PII is stored on-chain.',
      tech: 'Solidity v0.8.24 • EVM State Anchor',
    },
    {
      title: '5. Zero-Knowledge Proof Disclosure',
      icon: 'fa-user-secret',
      color: 'text-purple-400',
      description:
        'Holders can generate non-interactive zero-knowledge proofs (Fiat-Shamir Schnorr NIZKP and Bulletproofs-style range proofs) to verify claims (e.g. grade >= 3.5) without revealing their name or exact score.',
      tech: 'zk-SNARKs • Selective Disclosure',
    },
  ];

  const categories = [
    { name: 'Academic Degrees', count: '1,840+', icon: 'fa-graduation-cap', color: 'from-blue-500 to-indigo-600' },
    { name: 'Professional Licenses', count: '920+', icon: 'fa-award', color: 'from-emerald-500 to-teal-600' },
    { name: 'Government Credentials', count: '450+', icon: 'fa-landmark', color: 'from-amber-500 to-orange-600' },
    { name: 'Legal Documents', count: '280+', icon: 'fa-scale-balanced', color: 'from-purple-500 to-pink-600' },
    { name: 'Employment Records', count: '610+', icon: 'fa-briefcase', color: 'from-cyan-500 to-blue-600' },
    { name: 'Training & Skills', count: '1,120+', icon: 'fa-certificate', color: 'from-rose-500 to-red-600' },
  ];

  const handleLaunchDemo = async (role: 'ISSUER' | 'HOLDER') => {
    try {
      await demoLogin(role);
      onNotify(`Switched to demo session as ${role}!`, 'success');
      setActiveTab('workspace');
    } catch (e: any) {
      onNotify(e.message, 'error');
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden border border-slate-800">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-slate-800/90 backdrop-blur border border-slate-700 px-4 py-1.5 rounded-full text-xs text-emerald-300 font-medium">
              <i className="fa-solid fa-shield-halved text-emerald-400"></i>
              <span>W3C Verifiable Credentials & zk-SNARK Privacy Engine</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Tamper-Proof Digital Credentials with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Zero-Knowledge Trust
              </span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              CertiChain decouples document verification from personal data exposure. Sensitive credentials are
              encrypted off-chain with AES-256-GCM, while cryptographic Merkle & SHA-256 proofs are anchored to Ethereum
              smart contracts for instant verification.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => handleLaunchDemo('ISSUER')}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5 flex items-center"
              >
                <i className="fa-solid fa-rocket mr-2"></i> Launch Issuer Demo
              </button>
              <button
                onClick={() => setActiveTab('verify')}
                className="bg-slate-800/90 hover:bg-slate-700 text-white font-semibold border border-slate-600 px-5 py-3.5 rounded-xl text-sm transition-all hover:-translate-y-0.5 flex items-center"
              >
                <i className="fa-solid fa-magnifying-glass mr-2 text-emerald-400"></i> Verify Certificate
              </button>
              <button
                onClick={() => setActiveTab('studio')}
                className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold border border-amber-500/30 px-5 py-3.5 rounded-xl text-sm transition-all hover:-translate-y-0.5 flex items-center"
              >
                <i className="fa-solid fa-wand-magic-sparkles mr-2"></i> Certificate Studio
              </button>
            </div>
          </div>

          {/* Live Network Telemetry Card */}
          <div className="lg:col-span-5 bg-slate-950/70 backdrop-blur-md border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Live Smart Contract Telemetry
              </span>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                Solidity v0.8.24
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Anchored Proofs</div>
                <div className="text-2xl font-black text-white mt-1 font-mono">{analytics.totalIssued || 4}</div>
                <div className="text-[10px] text-emerald-400 mt-0.5">
                  <i className="fa-solid fa-arrow-trend-up mr-1"></i>100% On-Chain
                </div>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Verified Issuers</div>
                <div className="text-2xl font-black text-indigo-400 mt-1 font-mono">{analytics.totalOrgs || 3}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Multi-Sig Approved</div>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">ZKP Verifications</div>
                <div className="text-2xl font-black text-purple-400 mt-1 font-mono">1,428</div>
                <div className="text-[10px] text-purple-300 mt-0.5">0 Bytes PII Exposed</div>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Avg Verification</div>
                <div className="text-2xl font-black text-cyan-400 mt-1 font-mono">12 ms</div>
                <div className="text-[10px] text-cyan-300 mt-0.5">O(1) Hash Lookup</div>
              </div>
            </div>
            <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800/90 font-mono text-[11px] text-slate-400 flex items-center justify-between">
              <span>
                Contract:{' '}
                <strong className="text-slate-200">
                  {telemetry.contractAddress
                    ? `${telemetry.contractAddress.slice(0, 6)}...${telemetry.contractAddress.slice(-6)}`
                    : '0x7F4e...93B2c8'}
                </strong>
              </span>
              <button onClick={() => setActiveTab('blockchain')} className="text-emerald-400 hover:underline">
                Inspect Ledger →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive System Architecture Workflow */}
      <div className="glass-panel rounded-3xl border border-slate-200 shadow-xl p-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h3 className="text-2xl font-bold text-slate-800">How the Privacy Engine Works</h3>
            <p className="text-sm text-slate-500">
              Click any stage below to inspect the cryptographic protocol powering CertiChain.
            </p>
          </div>
          <span className="text-xs font-mono bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full border border-emerald-500/20 font-semibold">
            Interactive Architecture
          </span>
        </div>

        {/* Stage Selector Pills */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {workflowStages.map((stage, idx) => (
            <button
              key={idx}
              onClick={() => setActiveWorkflowStage(idx)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                activeWorkflowStage === idx
                  ? 'bg-slate-900 text-white border-emerald-500 shadow-lg shadow-emerald-500/10 -translate-y-1'
                  : 'bg-white theme-surface border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-2 mb-2">
                <i className={`fa-solid ${stage.icon} ${stage.color} text-lg`}></i>
                <span className="text-xs font-mono font-bold opacity-60">Step 0{idx + 1}</span>
              </div>
              <div className="text-xs font-bold line-clamp-1">{stage.title.split('. ')[1]}</div>
            </button>
          ))}
        </div>

        {/* Detailed Stage Card */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4 mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl">
                <i
                  className={`fa-solid ${workflowStages[activeWorkflowStage].icon} ${workflowStages[activeWorkflowStage].color}`}
                ></i>
              </div>
              <div>
                <h4 className="text-lg font-bold">{workflowStages[activeWorkflowStage].title}</h4>
                <span className="text-xs font-mono text-emerald-400">
                  {workflowStages[activeWorkflowStage].tech}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400 font-mono">Stage {activeWorkflowStage + 1} of 5</span>
              <button
                onClick={() => setActiveWorkflowStage((p) => (p + 1) % workflowStages.length)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
              >
                Next Stage <i className="fa-solid fa-arrow-right ml-1"></i>
              </button>
            </div>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed max-w-3xl">
            {workflowStages[activeWorkflowStage].description}
          </p>
        </div>
      </div>

      {/* Supported Certificate Categories Showcase */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h3 className="text-2xl font-bold text-slate-800">Multi-Category Credential Support</h3>
          <p className="text-sm text-slate-500">
            Engineered to support any official credential category with customized schemas, templates, and cryptographic seals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <div
              key={i}
              className="glass-panel p-5 rounded-2xl border border-slate-200 hover-lift cursor-pointer flex items-center space-x-4"
              onClick={() => setActiveTab('verify')}
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center text-xl shadow-md`}
              >
                <i className={`fa-solid ${cat.icon}`}></i>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-800">{cat.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{cat.count} Credentials Verified</p>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-4 hover-lift">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl shadow-inner">
            <i className="fa-solid fa-award"></i>
          </div>
          <h4 className="text-lg font-bold text-slate-800">Certificate Frame Studio</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Generate framed credentials in 4 distinct aesthetic styles: Royal Gold Embossed, Cyber Dark Matrix, Swiss Minimalist, and Quantum Hologram.
          </p>
          <button
            onClick={() => setActiveTab('studio')}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            Open Frame Studio <i className="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-4 hover-lift">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center text-xl shadow-inner">
            <i className="fa-solid fa-user-secret"></i>
          </div>
          <h4 className="text-lg font-bold text-slate-800">Zero-Knowledge Proofs</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Generate mathematical selective disclosure tokens and range proofs (GPA &gt;= 3.5). Prove credential authenticity without revealing name, email, or exact grade.
          </p>
          <button
            onClick={() => setActiveTab('zkp')}
            className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1"
          >
            Generate ZKP Token <i className="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-200 space-y-4 hover-lift">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-xl shadow-inner">
            <i className="fa-solid fa-flask-vial"></i>
          </div>
          <h4 className="text-lg font-bold text-slate-800">Interactive Hash Lab</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Real-time cryptographic laboratory. Observe the avalanche effect, calculate file digests via browser Web Crypto, and verify document tamper detection.
          </p>
          <button
            onClick={() => setActiveTab('lab')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            Launch Hash Lab <i className="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
