import React from 'react';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface Props {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<Props> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto p-4 rounded-2xl shadow-2xl border text-xs font-semibold flex items-start space-x-3 animate-toast ${
            t.type === 'success'
              ? 'bg-slate-900 text-white border-emerald-500 shadow-emerald-500/10'
              : t.type === 'error'
              ? 'bg-red-950 text-white border-red-500 shadow-red-500/10'
              : 'bg-slate-900 text-white border-cyan-500 shadow-cyan-500/10'
          }`}
        >
          <div className="mt-0.5">
            {t.type === 'success' ? (
              <i className="fa-solid fa-circle-check text-emerald-400 text-base"></i>
            ) : t.type === 'error' ? (
              <i className="fa-solid fa-triangle-exclamation text-red-400 text-base"></i>
            ) : (
              <i className="fa-solid fa-circle-info text-cyan-400 text-base"></i>
            )}
          </div>
          <div className="flex-1 leading-snug">{t.message}</div>
          <button
            onClick={() => onDismiss(t.id)}
            className="text-slate-400 hover:text-white transition text-xs"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      ))}
    </div>
  );
};
