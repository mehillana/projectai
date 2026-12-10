import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="gelatin-squish px-3 py-1.5 rounded-xl bg-white/75 dark:bg-white/15 border border-white/80 dark:border-white/25 text-xs font-semibold text-slate-950 dark:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Instal·lar app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="gelatin-squish px-3 py-1.5 rounded-xl bg-white/75 border border-white/80 text-xs font-semibold text-slate-950 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Instal·lar a iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4"
          >
            <div className="gelatin-surface-strong max-w-sm w-full rounded-[28px] p-6 space-y-3 text-slate-950 dark:text-white">
              <h3 className="font-display text-base font-extrabold">
                Instal·lar Projectai a iPhone / iPad
              </h3>
              <p className="text-xs leading-relaxed opacity-85">
                1. Prem el botó <strong>Compartir</strong> a Safari.
                <br />
                2. Tria <strong>Afegir a la pantalla d’inici</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer"
              >
                Entesos
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
