import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-lg bg-[#14A0FF] px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#38B2FF] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14A0FF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#111827]"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Installer l&apos;app</span>
        <span className="sm:hidden">Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14A0FF]"
        >
          <Download className="w-4 h-4 text-[#0284C7] dark:text-[#14A0FF] shrink-0" aria-hidden="true" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111827] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Installer sur iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="mt-4 space-y-3 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                <li className="flex items-start gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#0284C7] dark:text-[#14A0FF] mt-0.5">01.</span>
                  <span>
                    Appuyez sur le bouton{' '}
                    <strong className="text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1">
                      Partager <Share className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#14A0FF]" />
                    </strong>{' '}
                    dans la barre Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#0284C7] dark:text-[#14A0FF] mt-0.5">02.</span>
                  <span>
                    Faites défiler vers le bas et sélectionnez{' '}
                    <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Sur l&apos;écran d&apos;accueil</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[#14A0FF] text-sm font-semibold text-[#111827] hover:bg-[#38B2FF] transition-colors"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
