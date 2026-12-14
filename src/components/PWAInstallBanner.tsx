import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { useChurch } from '../context/ChurchContext';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'card' }> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { theme } = useChurch();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="text-xs text-slate-600 font-medium">
          Aplicativo instalado neste dispositivo
        </div>
      );
    }
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          onClick={handleAction}
          className="install-compact inline-flex items-center gap-2 px-4 py-2.5 text-xs font-extrabold rounded-xl border border-blue-200 bg-white text-blue-950 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 min-h-[42px] shadow-sm"
        >
          <Download className="w-4 h-4" />
          <span>{isInstallable ? 'Instalar aplicativo' : 'Como instalar o aplicativo'}</span>
        </button>
      ) : (
        <button
          onClick={handleAction}
          style={{ backgroundColor: theme.primary }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Smartphone className="w-4 h-4" />
          <span>{isInstallable ? 'Instalar Agora' : 'Como Instalar no Celular e Windows'}</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Instalar no seu dispositivo
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Funciona como aplicativo nativo no Android, iPhone/iPad e Windows.
                </p>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="Fechar guia"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="pb-3 border-b border-slate-100">
                <p className="font-semibold text-slate-900">Android (Chrome ou Edge)</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Toque no menu do navegador (três pontinhos) e selecione <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
                </p>
              </div>

              <div className="pb-3 border-b border-slate-100">
                <p className="font-semibold text-slate-900">
                  iPhone e iPad (iOS Safari) {isIOS ? '· Seu dispositivo' : ''}
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  1. Toque no botão <strong>Compartilhar</strong> (ícone com seta para cima na barra do Safari).<br />
                  2. Role e toque em <strong>Adicionar à Tela de Início</strong>.
                </p>
              </div>

              <div>
                <p className="font-semibold text-slate-900">Windows (Edge ou Chrome)</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Clique no ícone de instalação na barra de endereço (canto direito) para fixar o app na Área de Trabalho e no Menu Iniciar.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors min-h-[44px]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-medium shadow-md">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Modo offline · Exibindo dados em cache</span>
    </div>
  );
};
