import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTelemetry } from '../services/api';
import { Telemetry } from '../types';

interface Props {
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onNavigateWorkspace: () => void;
}

export const NetworkBanner: React.FC<Props> = ({ onNotify, onNavigateWorkspace }) => {
  const { demoLogin } = useAuth();
  const [telemetry, setTelemetry] = useState<Telemetry>({
    blockNumber: 14214,
    gasPrice: '14.2 Gwei',
    network: 'EVM Mainnet Fork',
    status: 'Active',
    contractAddress: '0x7F4e2A83C901b0fDe24329a1b918349293B2c8',
  });

  useEffect(() => {
    const fetchTel = async () => {
      try {
        const data = await getTelemetry();
        if (data) setTelemetry(data);
      } catch (e) {
        // use fallback
      }
    };
    fetchTel();
    const interval = setInterval(fetchTel, 12000);
    return () => clearInterval(interval);
  }, []);

  const handleDemoClick = async (role: 'ISSUER' | 'HOLDER' | 'ADMIN') => {
    try {
      await demoLogin(role);
      onNotify(`Switched to demo session as ${role}!`, 'success');
      onNavigateWorkspace();
    } catch (err: any) {
      onNotify(err.message, 'error');
    }
  };

  return (
    <div className="bg-slate-950 border-b border-slate-800 text-slate-300 px-4 py-2 text-xs font-mono shadow-inner relative z-30">
      <div className="max-w-7xl mx-auto w-full flex flex-wrap justify-between items-center gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.9)] animate-pulse"></span>
            <span className="text-[11px]">
              EVM Network: <strong className="text-white">{telemetry.network}</strong>
            </span>
          </div>
          <span className="bg-emerald-950/90 px-2.5 py-0.5 rounded text-[11px] text-emerald-300 border border-emerald-800/80">
            Block #{telemetry.blockNumber}
          </span>
          <span className="hidden md:inline-flex items-center text-[11px] text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
            <i className="fa-solid fa-fire-flame-curved mr-1 text-amber-400"></i> Gas: <span className="ml-1 font-bold">{telemetry.gasPrice}</span>
          </span>
          <span className="hidden xl:inline-flex items-center text-[11px] text-purple-300">
            <i className="fa-solid fa-lock mr-1"></i> Zero-PII On-Chain • AES-256-GCM + zk-SNARKs
          </span>
        </div>

        {/* Instant 1-Click Demo Role Switcher */}
        <div className="flex items-center space-x-1.5 text-[11px]">
          <span className="text-slate-400 hidden sm:inline">
            <i className="fa-solid fa-bolt text-amber-400 mr-1"></i>Quick Demo Login:
          </span>
          <button
            onClick={() => handleDemoClick('ISSUER')}
            className="px-2 py-0.5 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/60 transition"
          >
            Organization
          </button>
          <button
            onClick={() => handleDemoClick('HOLDER')}
            className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 transition"
          >
            Holder Vault
          </button>
          <button
            onClick={() => handleDemoClick('ADMIN')}
            className="px-2 py-0.5 rounded bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-700/60 transition"
          >
            Admin Governance
          </button>
        </div>
      </div>
    </div>
  );
};
