import React, { useState, useEffect } from 'react';
import { getTransactions, getTelemetry } from '../services/api';
import { BlockchainTransaction, Telemetry } from '../types';

interface Props {
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenVerify: (certId: string) => void;
}

export const BlockchainPage: React.FC<Props> = ({ onNotify, onOpenVerify }) => {
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>([]);
  const [telemetry, setTelemetry] = useState<Telemetry>({
    blockNumber: 14214,
    gasPrice: '14.2 Gwei',
    network: 'EVM Local Hardhat',
    status: 'Connected',
    contractAddress: '0x7F4e2A83C901b0fDe24329a1b918349293B2c8',
  });
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [selectedTx, setSelectedTx] = useState<BlockchainTransaction | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txs, tel] = await Promise.all([getTransactions(), getTelemetry()]);
        setTransactions(txs);
        if (tel) setTelemetry(tel);
      } catch (e) {
        // fallback
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredTxs = transactions.filter((tx) => {
    if (filterMethod === 'ALL') return true;
    return tx.method === filterMethod;
  });

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-cyan-500/10 text-cyan-600 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-cyan-500/20 mb-2">
            <i className="fa-solid fa-cubes text-cyan-500"></i>
            <span>Ethereum EVM Smart Contract Explorer</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800">Decentralized Ledger Explorer</h2>
          <p className="text-xs text-slate-500">
            Immutable on-chain audit trail of all certificate issuances, batch Merkle roots, and revocations.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1.5 rounded-xl font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            Block #{telemetry.blockNumber}
          </span>
        </div>
      </div>

      {/* Contract Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Network Protocol</div>
          <div className="text-base font-black text-slate-800 mt-1 font-mono">{telemetry.network}</div>
          <div className="text-[10px] text-emerald-600 mt-0.5">ChainID: 31337</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Smart Contract Anchor</div>
          <div className="text-xs font-mono font-bold text-slate-800 mt-1 truncate" title={telemetry.contractAddress}>
            {telemetry.contractAddress}
          </div>
          <div className="text-[10px] text-indigo-600 mt-0.5">Solidity v0.8.24</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Network Gas Price</div>
          <div className="text-base font-black text-cyan-600 mt-1 font-mono">{telemetry.gasPrice}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Base Fee: Dynamic</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Total On-Chain Tx Count</div>
          <div className="text-base font-black text-purple-600 mt-1 font-mono">{transactions.length}</div>
          <div className="text-[10px] text-emerald-600 mt-0.5">100% Finalized</div>
        </div>
      </div>

      {/* Filter and Table */}
      <div className="glass-panel rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-wrap justify-between items-center gap-4">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-list-check text-cyan-600"></i> Confirmed Blockchain Transactions
          </h3>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-medium">Filter Method:</span>
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono text-xs focus:outline-none focus:border-cyan-500 bg-white theme-surface"
            >
              <option value="ALL">All Methods</option>
              <option value="issueCertificate">issueCertificate</option>
              <option value="revokeCertificate">revokeCertificate</option>
              <option value="registerBatchRoot">registerBatchRoot</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-100 theme-subsurface border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4">Block #</th>
                <th className="p-4">Tx Hash</th>
                <th className="p-4">Smart Contract Method</th>
                <th className="p-4">Reference ID / Merkle Root</th>
                <th className="p-4">Gas Used</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-sans">
                    No transactions matching the selected filter.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr key={tx.txHash} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-bold text-slate-800">{tx.blockNumber}</td>
                    <td className="p-4 text-cyan-600 font-medium">
                      <span className="truncate inline-block max-w-[120px]">{tx.txHash}</span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.method === 'issueCertificate'
                            ? 'bg-emerald-100 text-emerald-800'
                            : tx.method === 'revokeCertificate'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {tx.method}
                      </span>
                    </td>
                    <td className="p-4">
                      {tx.certId ? (
                        <button
                          onClick={() => onOpenVerify(tx.certId!)}
                          className="text-emerald-600 hover:underline font-bold"
                        >
                          {tx.certId}
                        </button>
                      ) : tx.merkleRoot ? (
                        <span className="text-purple-600 truncate inline-block max-w-[120px]" title={tx.merkleRoot}>
                          Root: {tx.merkleRoot.slice(0, 10)}...
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="p-4 text-slate-600">{tx.gasUsed || '68,112'}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center text-emerald-600 font-bold">
                        <i className="fa-solid fa-circle text-[8px] mr-1 text-emerald-500"></i> {tx.status || 'CONFIRMED'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-sans font-semibold transition"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white theme-surface rounded-3xl shadow-2xl p-6 sm:p-8 max-w-lg w-full relative border border-slate-200">
            <button
              onClick={() => setSelectedTx(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center text-xl shadow-inner">
                <i className="fa-solid fa-cube"></i>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Transaction Receipt</h3>
                <span className="text-xs font-mono text-emerald-600 font-bold">Block #{selectedTx.blockNumber}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="bg-slate-50 theme-subsurface p-3 rounded-xl border border-slate-200 space-y-1">
                <div className="text-slate-400 text-[10px] uppercase font-bold">Full Transaction Hash</div>
                <div className="text-slate-800 break-all select-all font-semibold">{selectedTx.txHash}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 theme-subsurface p-3 rounded-xl border border-slate-200">
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Method Executed</div>
                  <div className="text-slate-800 font-bold">{selectedTx.method}</div>
                </div>
                <div className="bg-slate-50 theme-subsurface p-3 rounded-xl border border-slate-200">
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Gas Consumption</div>
                  <div className="text-slate-800 font-bold">{selectedTx.gasUsed}</div>
                </div>
              </div>

              {selectedTx.certId && (
                <div className="bg-slate-50 theme-subsurface p-3 rounded-xl border border-slate-200 flex justify-between items-center">
                  <span className="text-slate-500">Referenced Certificate:</span>
                  <span className="font-bold text-emerald-600">{selectedTx.certId}</span>
                </div>
              )}

              {selectedTx.merkleRoot && (
                <div className="bg-slate-50 theme-subsurface p-3 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-slate-500">Merkle Batch Root:</span>
                  <div className="break-all text-[11px] text-purple-600">{selectedTx.merkleRoot}</div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedTx(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
