import React, { useState } from 'react';
import { Check, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallControl: React.FC = () => {
  const { canPromptNatively, isInstalled, isIOS, promptInstall } =
    usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
        <Check className="h-3.5 w-3.5" />
        App Installed
      </span>
    );
  }

  const handleClick = async () => {
    if (canPromptNatively) {
      const result = await promptInstall();
      if (result === 'prompted') return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
        <span>Get App</span>
      </button>

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-emerald-400">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="pwa-install-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Install PropCraft AI App
                  </h3>
                  <p className="text-xs text-slate-500">
                    Offline auto-save &amp; instant home screen access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">
                  iOS Safari 2-Step Install:
                </p>
                <ol className="space-y-2.5 text-xs leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[11px] font-bold text-white">
                      1
                    </span>
                    <span>
                      Tap the <strong className="inline-flex items-center gap-1 text-slate-900">Share <Share className="h-3 w-3 inline" /></strong> button in Safari&apos;s bottom or top toolbar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                      2
                    </span>
                    <span>
                      Scroll down and tap <strong className="text-slate-900">Add to Home Screen</strong>, then tap <strong className="text-slate-900">Add</strong>.
                    </span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-900 text-sm">
                  Install on Desktop or Android:
                </p>
                <p>
                  1. Open your browser menu (or click the install icon in the
                  address bar).
                </p>
                <p>
                  2. Select <strong className="text-slate-900">Install PropCraft AI</strong> or <strong className="text-slate-900">Add to Home screen</strong> for standalone offline access.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full rounded-lg bg-[#0F172A] py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
