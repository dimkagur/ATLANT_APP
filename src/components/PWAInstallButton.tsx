import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[40px] px-3 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Установить</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="min-h-[40px] px-3 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">На экран</span>
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
                <h2 id="ios-install-title" className="text-lg font-bold text-slate-900">
                  Установить на iPhone
                </h2>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Закрыть"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-3 text-sm text-slate-700">
                <p>1. Нажмите кнопку <strong>«Поделиться»</strong> внизу экрана Safari.</p>
                <p>2. Прокрутите вниз и выберите <strong>«На экран «Домой»</strong>.</p>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="mt-2 w-full min-h-[44px] bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl transition-colors"
                >
                  Понятно
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
      <span>Офлайн-режим · Работает из памяти устройства</span>
    </div>
  );
};
