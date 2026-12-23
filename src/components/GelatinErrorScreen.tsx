import React, { useState } from 'react';
import { ArrowLeft, RefreshCw, Shuffle, Sparkles } from 'lucide-react';
import {
  HIDDEN_ERROR_CODES,
  SHOWCASE_ERROR_CODES,
  getGelatinErrorSpec,
} from '../utils/gelatinErrors';

interface GelatinErrorScreenProps {
  initialCode?: number;
  missingPath?: string;
  customDetail?: string;
  onGoHome: () => void;
}

export const GelatinErrorScreen: React.FC<GelatinErrorScreenProps> = ({
  initialCode = 404,
  missingPath,
  customDetail,
  onGoHome,
}) => {
  const [errorCode, setErrorCode] = useState(initialCode);
  const [excuseIdx, setExcuseIdx] = useState(0);
  const [hiddenIdx, setHiddenIdx] = useState(0);
  const [wobble, setWobble] = useState(false);

  const spec = getGelatinErrorSpec(errorCode);
  const activeExcuse = spec.excuses[excuseIdx % spec.excuses.length];

  const triggerWobble = () => {
    setWobble(true);
    setTimeout(() => setWobble(false), 560);
  };

  return (
    <main
      data-testid="gelatin-error-page"
      className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12"
    >
      <div className="gelatin-surface-strong max-w-2xl w-full rounded-[38px] p-8 sm:p-12 text-center space-y-6">
        <img src={`${import.meta.env.BASE_URL}il/projectai-error.webp`} alt="" width={800} height={566} className="mx-auto w-full max-w-[260px] rounded-3xl" />
        <button
          type="button"
          onClick={() => {
            setExcuseIdx((i) => i + 1);
            triggerWobble();
          }}
          aria-label={`Toca la gota d’error ${spec.code} per canviar l’excusa`}
          className={`gelatin-blob gelatin-squish mx-auto w-32 h-32 flex flex-col items-center justify-center border-2 border-white/85 dark:border-white/35 cursor-pointer ${
            wobble ? 'animate-jelly-pop' : ''
          }`}
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.88), rgba(255,255,255,0.22) 60%, rgba(255,255,255,0.4))',
            boxShadow:
              '0 22px 46px -14px rgba(15,23,42,0.18), inset 0 4px 10px rgba(255,255,255,0.98)',
          }}
        >
          <span className="font-display text-3xl font-extrabold font-mono-tabular text-slate-950 dark:text-white leading-none">
            {spec.code}
          </span>
          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 mt-1">
            Toca per excusa
          </span>
        </button>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono-tabular">
            Error {spec.code} · {spec.title}
          </p>
          <h1
            className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {spec.headline}
          </h1>
          <p className="text-xs sm:text-sm text-slate-800/85 dark:text-slate-200/85 max-w-lg mx-auto leading-relaxed">
            {customDetail || activeExcuse}
          </p>
          {missingPath && errorCode === 404 && (
            <p className="text-[11px] font-mono-tabular text-slate-600 dark:text-slate-400">
              Ruta evaporada: {missingPath}
            </p>
          )}
        </div>

        {/* Switch between funny error numbers */}
        <div className="space-y-2 pt-2">
          <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
            Explora altres números d’error absurds:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {SHOWCASE_ERROR_CODES.map((code) => (
              <button
                key={code}
                type="button"
                data-testid={`error-code-btn-${code}`}
                onClick={() => {
                  setErrorCode(code);
                  setExcuseIdx(0);
                  triggerWobble();
                }}
                aria-pressed={errorCode === code}
                className={`px-3 py-1 rounded-xl font-mono-tabular text-xs font-bold cursor-pointer border transition-colors ${
                  errorCode === code
                    ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-transparent'
                    : 'bg-white/60 dark:bg-white/10 text-slate-800 dark:text-slate-200 border-white/70 dark:border-white/20 hover:bg-white/85'
                }`}
              >
                {code}
              </button>
            ))}
            <button
              type="button"
              data-testid="error-code-roulette-btn"
              onClick={() => {
                const next = HIDDEN_ERROR_CODES[hiddenIdx % HIDDEN_ERROR_CODES.length];
                setHiddenIdx((i) => i + 1);
                setErrorCode(next);
                setExcuseIdx(0);
                triggerWobble();
              }}
              className="px-3 py-1 rounded-xl font-mono-tabular text-xs font-bold cursor-pointer border bg-white/75 dark:bg-white/15 text-slate-900 dark:text-white border-white/80 dark:border-white/25 hover:bg-white flex items-center gap-1"
            >
              <Shuffle className="w-3 h-3" aria-hidden="true" />
              <span>Altres codis</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGoHome}
            data-testid="not-found-home-btn"
            className="gelatin-squish px-5 py-2.5 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{spec.actionHint.split('.')[0]}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setExcuseIdx((i) => i + 1);
              triggerWobble();
            }}
            className="gelatin-squish px-4 py-2.5 rounded-2xl bg-white/75 dark:bg-white/15 border border-white/80 dark:border-white/25 text-xs font-semibold text-slate-950 dark:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Una altra excusa</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-600/80 dark:text-slate-400/80 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          <span>Consell de supervivència: cap gelatina real ha patit danys en aquest error.</span>
        </p>
      </div>
    </main>
  );
};
