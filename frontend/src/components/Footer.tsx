import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-xs py-10 mt-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="bg-emerald-500 text-slate-950 font-black p-1.5 rounded-lg text-sm flex items-center justify-center w-8 h-8">
                <i className="fa-solid fa-shield-halved"></i>
              </div>
              <span className="text-base font-extrabold text-white">
                Certi<span className="text-emerald-400">Chain</span>
              </span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              A Blockchain-Based Framework for Secure and Privacy-Preserving Certificate Verification. Powered by
              Ethereum EVM Smart Contracts, AES-256-GCM, and Zero-Knowledge Proofs.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Cryptographic Features</h4>
            <ul className="space-y-2 text-[11px]">
              <li>SHA-256 Digest Verification</li>
              <li>AES-256-GCM Off-Chain Encryption</li>
              <li>Merkle Tree Batch Anchoring</li>
              <li>Fiat-Shamir zk-SNARK Selective Proofs</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Supported Credentials</h4>
            <ul className="space-y-2 text-[11px]">
              <li>Academic & University Degrees</li>
              <li>Government IDs & Tax Clearances</li>
              <li>Professional Engineering Licenses</li>
              <li>Corporate & Training Certificates</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Standards Compliance</h4>
            <ul className="space-y-2 text-[11px]">
              <li>W3C Verifiable Credentials 2.0</li>
              <li>Decentralized Identifiers (DID)</li>
              <li>Solidity Smart Contract (v0.8.24)</li>
              <li>OpenID Foundation Identity Protocols</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500 font-mono">
          <div>© {new Date().getFullYear()} CertiChain Protocol. Open Cryptographic Architecture.</div>
          <div className="flex items-center space-x-4">
            <span>EVM ChainID: 31337</span>
            <span>Zero-PII On-Chain</span>
            <span className="text-emerald-400 font-bold">Status: Online</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
