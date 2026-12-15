import React from 'react';
import { Certificate } from '../types';

interface Props {
  cert: Certificate | null;
  onClose: () => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const QRModal: React.FC<Props> = ({ cert, onClose, onNotify }) => {
  if (!cert) return null;

  const copyUrl = () => {
    const url = cert.verificationUrl || `${window.location.origin}/#verify?id=${cert.certId}`;
    navigator.clipboard.writeText(url);
    onNotify('Public verification URL copied to clipboard!', 'success');
  };

  const downloadQr = () => {
    if (!cert.qrDataUri) return;
    const a = document.createElement('a');
    a.href = cert.qrDataUri;
    a.download = `${cert.certId}_QRCode.png`;
    a.click();
    onNotify(`QR code saved for ${cert.certId}`, 'success');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-white theme-surface rounded-3xl shadow-2xl p-6 sm:p-8 max-w-sm w-full relative border border-slate-200 text-center flex flex-col items-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-3 text-xl shadow-inner">
          <i className="fa-solid fa-qrcode"></i>
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-1">Instant QR Verification</h3>
        <p className="text-xs text-slate-500 mb-4">Point any smartphone camera to verify this credential</p>

        {cert.qrDataUri ? (
          <div className="bg-white p-3 rounded-2xl shadow-inner border border-slate-200 mb-4 inline-block">
            <img src={cert.qrDataUri} alt={`QR Code for ${cert.certId}`} className="w-56 h-56 mx-auto rounded-lg" />
          </div>
        ) : (
          <div className="w-56 h-56 flex items-center justify-center bg-slate-100 rounded-2xl mb-4 text-xs text-slate-400">
            QR code generating...
          </div>
        )}

        <div className="w-full bg-slate-50 theme-subsurface p-3 rounded-xl border border-slate-200 text-left mb-4 space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">ID:</span>
            <span className="font-mono font-bold text-slate-800">{cert.certId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Holder:</span>
            <span className="font-semibold text-slate-800">{cert.holderName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Status:</span>
            <span className={`font-bold ${cert.status === 'VALID' ? 'text-emerald-500' : 'text-red-500'}`}>
              {cert.status}
            </span>
          </div>
        </div>

        <div className="flex gap-2 w-full">
          <button
            onClick={copyUrl}
            className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center justify-center gap-1.5"
          >
            <i className="fa-regular fa-copy"></i> Copy Link
          </button>
          <button
            onClick={downloadQr}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
          >
            <i className="fa-solid fa-download"></i> Save Image
          </button>
        </div>
      </div>
    </div>
  );
};
