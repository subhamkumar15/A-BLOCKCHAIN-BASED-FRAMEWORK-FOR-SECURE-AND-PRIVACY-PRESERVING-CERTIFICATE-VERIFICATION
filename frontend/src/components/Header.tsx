import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme, Theme } from '../context/ThemeContext';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const Header: React.FC<Props> = ({ activeTab, setActiveTab, onOpenAuth }) => {
  const { user, logout, connectedWallet, connectWallet } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="bg-slate-900/95 backdrop-blur-md text-white sticky top-0 z-40 border-b border-slate-800 shadow-lg transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div
            className="flex items-center space-x-3 cursor-pointer hover:opacity-90 transition"
            onClick={() => setActiveTab('overview')}
          >
            <div className="bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 font-black p-2 rounded-xl text-lg flex items-center justify-center w-10 h-10 shadow-emerald-500/25 shadow-lg">
              <i className="fa-solid fa-shield-halved"></i>
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Certi<span className="text-emerald-400">Chain</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-semibold text-slate-400 ml-2 py-0.5 px-2 bg-slate-800 rounded-full border border-slate-700">
                v4.5 Enterprise
              </span>
            </div>
          </div>

          {/* Main Nav */}
          <nav className="hidden lg:flex items-center space-x-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'text-emerald-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-compass"></i> Overview
            </button>
            <button
              onClick={() => setActiveTab('verify')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'verify'
                  ? 'text-emerald-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-magnifying-glass-chart"></i> Verify
            </button>
            <button
              onClick={() => setActiveTab('studio')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'studio'
                  ? 'text-amber-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-award text-amber-400"></i> Frame Studio
            </button>
            <button
              onClick={() => setActiveTab('zkp')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'zkp'
                  ? 'text-purple-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-user-secret text-purple-400"></i> ZKP Privacy
            </button>
            <button
              onClick={() => setActiveTab('lab')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'lab'
                  ? 'text-indigo-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-flask-vial text-indigo-400"></i> Hash Lab
            </button>
            <button
              onClick={() => setActiveTab('blockchain')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'blockchain'
                  ? 'text-cyan-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-cubes text-cyan-400"></i> Ledger
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'analytics'
                  ? 'text-teal-400 bg-slate-800/90 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className="fa-solid fa-chart-pie text-teal-400"></i> Analytics
            </button>

            {user && (
              <button
                onClick={() => setActiveTab('workspace')}
                className={`px-3 py-2 rounded-lg transition-colors font-bold flex items-center gap-1.5 ${
                  activeTab === 'workspace'
                    ? 'text-emerald-300 bg-emerald-900/80 border border-emerald-600'
                    : 'text-emerald-300 bg-emerald-950/60 border border-emerald-700/50 hover:bg-emerald-900/60'
                }`}
              >
                <i className="fa-solid fa-table-columns"></i> Dashboard
              </button>
            )}
          </nav>

          {/* Right Controls: Theme, Wallet, Auth */}
          <div className="flex items-center space-x-2">
            {/* Theme Selector */}
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as Theme)}
              aria-label="Select visual theme"
              className="bg-slate-800 text-slate-200 text-xs font-medium px-2.5 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="emerald">🌿 Emerald Light</option>
              <option value="midnight">🌌 Cyber Midnight</option>
              <option value="royal">👑 Royal Amethyst</option>
              <option value="amber">🔥 Obsidian Gold</option>
            </select>

            {/* Web3 Wallet Button */}
            <button
              onClick={connectWallet}
              className="hidden sm:flex items-center space-x-1.5 text-xs font-mono bg-slate-800 hover:bg-slate-700 text-amber-300 px-3 py-2 rounded-lg border border-slate-700 transition-all"
              title="Connect Web3 Wallet"
            >
              <i className="fa-solid fa-wallet"></i>
              <span>{connectedWallet ? `${connectedWallet.slice(0, 6)}...${connectedWallet.slice(-4)}` : 'Connect Wallet'}</span>
            </button>

            {/* Auth Controls */}
            {!user ? (
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="text-xs font-semibold text-slate-300 hover:text-white px-2.5 py-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-2 rounded-lg transition-colors shadow-lg shadow-emerald-500/20"
                >
                  Sign Up
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2.5 bg-slate-800/90 rounded-full pl-1.5 pr-3 py-1 border border-slate-700">
                <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow">
                  {user.name.charAt(0)}
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-white leading-tight">{user.name}</span>
                  <span className="text-[9px] text-emerald-400 uppercase tracking-wider leading-tight">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="ml-1 text-slate-400 hover:text-red-400 transition-colors text-xs"
                  title="Logout"
                >
                  <i className="fa-solid fa-right-from-bracket"></i>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Quick Nav Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 space-x-1 border-t border-slate-800 text-xs font-medium no-scrollbar">
          <button onClick={() => setActiveTab('overview')} className="px-3 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 whitespace-nowrap">Overview</button>
          <button onClick={() => setActiveTab('verify')} className="px-3 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 whitespace-nowrap">Verify</button>
          <button onClick={() => setActiveTab('studio')} className="px-3 py-1.5 rounded-lg text-amber-300 hover:bg-slate-800 whitespace-nowrap">Frame Studio</button>
          <button onClick={() => setActiveTab('zkp')} className="px-3 py-1.5 rounded-lg text-purple-300 hover:bg-slate-800 whitespace-nowrap">ZKP Privacy</button>
          <button onClick={() => setActiveTab('lab')} className="px-3 py-1.5 rounded-lg text-indigo-300 hover:bg-slate-800 whitespace-nowrap">Hash Lab</button>
          <button onClick={() => setActiveTab('blockchain')} className="px-3 py-1.5 rounded-lg text-cyan-300 hover:bg-slate-800 whitespace-nowrap">Ledger</button>
          <button onClick={() => setActiveTab('analytics')} className="px-3 py-1.5 rounded-lg text-teal-300 hover:bg-slate-800 whitespace-nowrap">Analytics</button>
          {user && (
            <button onClick={() => setActiveTab('workspace')} className="px-3 py-1.5 rounded-lg text-emerald-400 font-bold bg-slate-800 whitespace-nowrap">Dashboard</button>
          )}
        </div>
      </div>
    </header>
  );
};
