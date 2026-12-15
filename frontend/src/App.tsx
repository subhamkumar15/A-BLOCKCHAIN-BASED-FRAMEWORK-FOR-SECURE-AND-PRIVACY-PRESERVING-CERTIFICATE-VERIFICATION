import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { NetworkBanner } from './components/NetworkBanner';
import { ParticleNetwork } from './components/ParticleNetwork';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { QRModal } from './components/QRModal';
import { Toast, ToastMessage } from './components/Toast';

import { OverviewPage } from './pages/OverviewPage';
import { VerifyPage } from './pages/VerifyPage';
import { FrameStudioPage } from './pages/FrameStudioPage';
import { ZkpPage } from './pages/ZkpPage';
import { HashLabPage } from './pages/HashLabPage';
import { BlockchainPage } from './pages/BlockchainPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { Certificate } from './types';

export const App: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const [qrModalCert, setQrModalCert] = useState<Certificate | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Selected cert IDs passed between pages
  const [activeVerifyCertId, setActiveVerifyCertId] = useState<string | undefined>(undefined);
  const [activeStudioCertId, setActiveStudioCertId] = useState<string | undefined>(undefined);
  const [activeZkpCertId, setActiveZkpCertId] = useState<string | undefined>(undefined);

  // Hash router synchronization
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) return;
      if (hash.startsWith('verify')) {
        setActiveTab('verify');
        const urlParams = new URLSearchParams(hash.split('?')[1]);
        const id = urlParams.get('id');
        if (id) setActiveVerifyCertId(id);
      } else if (hash === 'studio') {
        setActiveTab('studio');
      } else if (hash === 'zkp') {
        setActiveTab('zkp');
      } else if (hash === 'lab') {
        setActiveTab('lab');
      } else if (hash === 'blockchain' || hash === 'ledger') {
        setActiveTab('blockchain');
      } else if (hash === 'workspace' || hash === 'dashboard') {
        setActiveTab('workspace');
      } else if (hash === 'analytics') {
        setActiveTab('analytics');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenInStudio = (certId: string) => {
    setActiveStudioCertId(certId);
    setActiveTab('studio');
  };

  const handleOpenInZkp = (certId: string) => {
    setActiveZkpCertId(certId);
    setActiveTab('zkp');
  };

  const handleOpenVerify = (certId: string) => {
    setActiveVerifyCertId(certId);
    setActiveTab('verify');
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Background animated particle canvas */}
      <ParticleNetwork />

      {/* Main Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.location.hash = tab;
        }}
        onOpenAuth={handleOpenAuth}
      />

      {/* Live Network & Quick Role Telemetry Sub-bar */}
      <NetworkBanner
        onNotify={addToast}
        onNavigateWorkspace={() => {
          setActiveTab('workspace');
          window.location.hash = 'workspace';
        }}
      />

      {/* Main Page Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {activeTab === 'overview' && (
          <OverviewPage
            setActiveTab={(tab) => {
              setActiveTab(tab);
              window.location.hash = tab;
            }}
            onNotify={addToast}
          />
        )}

        {activeTab === 'verify' && (
          <VerifyPage
            initialCertId={activeVerifyCertId}
            onNotify={addToast}
            onOpenInStudio={handleOpenInStudio}
            onOpenInZkp={handleOpenInZkp}
            onInspectLedger={() => {
              setActiveTab('blockchain');
              window.location.hash = 'blockchain';
            }}
          />
        )}

        {activeTab === 'studio' && (
          <FrameStudioPage initialCertId={activeStudioCertId} onNotify={addToast} />
        )}

        {activeTab === 'zkp' && (
          <ZkpPage
            initialCertId={activeZkpCertId}
            onNotify={addToast}
            onSendToVerifier={(token) => {
              setActiveTab('verify');
              window.location.hash = 'verify';
            }}
          />
        )}

        {activeTab === 'lab' && <HashLabPage onNotify={addToast} />}

        {activeTab === 'blockchain' && (
          <BlockchainPage onNotify={addToast} onOpenVerify={handleOpenVerify} />
        )}

        {activeTab === 'analytics' && <AnalyticsPage />}

        {activeTab === 'workspace' && (
          <WorkspacePage
            onNotify={addToast}
            onOpenQr={(cert) => setQrModalCert(cert)}
            onOpenStudio={handleOpenInStudio}
            onOpenZkp={handleOpenInZkp}
            onOpenVerify={handleOpenVerify}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Toasts */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onNotify={addToast}
        onSuccess={() => {
          setActiveTab('workspace');
          window.location.hash = 'workspace';
        }}
      />

      <QRModal cert={qrModalCert} onClose={() => setQrModalCert(null)} onNotify={addToast} />

      <Toast toasts={toasts} onDismiss={dismissDismiss => dismissToast(dismissDismiss)} />
    </div>
  );
};
