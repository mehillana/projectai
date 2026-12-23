import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  FileCode2,
  GitBranch,
  Layers3,
  Move,
  Sparkles,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingPageProps {
  hasSavedData: boolean;
  onEnterWorkspace: () => void;
  onTriggerErrorPreview?: (code: number) => void;
}

const ABSURD_SITUATIONS = [
  {
    id: 'tabs',
    time: 'Dilluns 09:02',
    title: 'Tens 47 pestanyes obertes i cap es diu «Projecte Final bo v3_DEFINITIU»',
    punchline:
      'Aquí tot queda al mateix espai blanc o en òrbita visual: tauler, fitxers i editor sense buscar per carpetes enterrades.',
  },
  {
    id: 'undo',
    time: 'Dijous 18:47',
    title: 'Algú ha esborrat mig document mentre prenia el segon cafè del dia',
    punchline:
      'Control de versions amb màquina del temps: prems restaurar a la v1.2 i com si el drama no hagués passat mai.',
  },
  {
    id: 'chat',
    time: 'Divendres 17:58',
    title: 'Li demanes a un xat d’IA que t’ajudi i et respon amb 6 paràgrafs filosòfics',
    punchline:
      'Cap xat etern: 4 botons directes de La Gelatina IA que generen fites, redacten documents i ordenen el tauler al segon.',
  },
  {
    id: 'merge',
    time: 'Dissabte 01:14',
    title: 'Dos projectes bessons acaben lluitant per veure quin sobreviu',
    punchline:
      'Arrossega un projecte damunt l’altre, es fonen com dues gotes de gelatina transparent i conserven cada arxiu i fita.',
  },
] as const;

export const LandingPage: React.FC<LandingPageProps> = ({
  hasSavedData,
  onEnterWorkspace,
  onTriggerErrorPreview,
}) => {
  const [orbGloss, setOrbGloss] = useState({ x: 36, y: 28, squished: false, tickles: 0 });
  const [activeSituationIdx, setActiveSituationIdx] = useState(0);
  const [footerClicks, setFooterClicks] = useState(0);
  const [warningClicks, setWarningClicks] = useState(0);

  const blobCaption =
    orbGloss.tickles >= 7
      ? 'M’has rebentat la física quàntica. Entra a treballar!'
      : orbGloss.tickles >= 4
        ? 'Prou pessigolles, que tinc un sprint demà!'
        : orbGloss.tickles >= 1
          ? 'Bloop. Sí, soc ridículament elàstica.'
          : 'Toca’m per comprovar la gelatina';

  const currentSituation = ABSURD_SITUATIONS[activeSituationIdx];

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-white text-slate-950">
      {/* Ultra-minimal Pure White Studio Sheen for Contrast Behind Transparent Gelatin */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(62% 52% at 78% 22%, rgba(226, 232, 240, 0.42) 0%, rgba(255, 255, 255, 0) 70%), radial-gradient(48% 45% at 18% 72%, rgba(241, 245, 249, 0.72) 0%, rgba(255, 255, 255, 0) 68%), #ffffff',
        }}
      />

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 pt-3">
        <div className="max-w-[1440px] mx-auto gelatin-white-surface rounded-[26px] px-5 h-14 flex items-center justify-between gap-8">
          <a
            href="#hero"
            className="font-display text-lg font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            Projectai
          </a>

          <nav
            aria-label="Navegació principal"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700"
          >
            <a
              href="#capacitats"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Estudi visual
            </a>
            <a
              href="#situacions"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Situacions
            </a>
            <a
              href="#versions"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Versions
            </a>
            <a
              href="#botons-ia"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Botons IA
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="gelatin-mega-squish px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasSavedData ? 'Tornar al meu espai' : 'Obrir espai'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="hero"
        className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10"
      >
        {/* Tiny Minimalist Warning Notice Requested */}
        <div
          data-testid="landing-gelatin-warning"
          className="flex items-center justify-center sm:justify-start"
        >
          <button
            type="button"
            onClick={() => {
              const next = warningClicks + 1;
              setWarningClicks(next);
              if (next >= 5 && onTriggerErrorPreview) {
                setWarningClicks(0);
                onTriggerErrorPreview(420);
              }
            }}
            className="inline-flex items-center gap-2 text-[11px] font-medium text-slate-600 px-3 py-1 rounded-full bg-slate-50/90 border border-slate-200/75 cursor-pointer"
          >
            <AlertTriangle className="w-3 h-3 text-slate-700 shrink-0" aria-hidden="true" />
            <span>Atenció: aquesta landing podria ser massa gelatinosa</span>
          </button>
        </div>

        {/* Pure White Hyper-Gelatinous Hero Split */}
        <section className="gelatin-white-surface rounded-[42px] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-[1.24fr_0.76fr] gap-8 items-center">
          <div className="space-y-6">
            <p className="text-xs font-semibold tracking-tight text-slate-600">
              Perquè un full de càlcul trist no es mereix els teus somnis
            </p>

            <h1
              className="font-display font-extrabold tracking-tight text-slate-950 leading-[1.03]"
              style={{ fontSize: 'clamp(2.4rem, 4.6vw, 4rem)', textWrap: 'balance' }}
            >
              La forma més absurda amb la que havies planificat un projecte. I funciona!
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-slate-700 max-w-2xl">
              Un espai blanc net, obert i tan transparent que quasi rellisca: arrossega tasques
              en òrbita, exposa fitxers a primera vista, escriu directament a l’editor i prem
              botons de <strong>La Gelatina IA</strong> sense patir xats eterns.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onEnterWorkspace}
                data-testid="landing-enter-btn"
                className="gelatin-mega-squish px-6 py-3 rounded-2xl bg-slate-950 text-white text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-slate-950/10"
              >
                <span>
                  {hasSavedData ? 'Continuar al meu espai' : 'Començar amb l’espai buit'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-medium text-slate-600">
                Comença buit de debò. Zero tasques falses de «Comprar llet».
              </span>
            </div>
          </div>

          {/* Ultra-Gelatinous Colorless White-Glass Specimen (Zero Rectangles!) */}
          <div className="relative flex flex-col items-center justify-center py-4">
            <img src={`${import.meta.env.BASE_URL}il/projectai-general.webp`} alt="" width={1200} height={848} className="w-full rounded-[34px] border-2 border-white shadow-sm" />
            {/* Soft orbiting colorless gelatin droplets tightly framing the specimen */}
            <div
              aria-hidden="true"
              className="gelatin-blob pointer-events-none absolute -top-1 right-10 w-14 h-14 border border-white bg-white/75"
              style={{
                boxShadow:
                  '0 14px 26px -10px rgba(15,23,42,0.16), inset 0 3px 6px rgba(255,255,255,1), inset 0 -6px 12px rgba(203,213,225,0.28)',
              }}
            />
            <div
              aria-hidden="true"
              className="gelatin-blob pointer-events-none absolute bottom-1 left-8 w-10 h-10 border border-white bg-white/80"
              style={{
                animationDelay: '1.8s',
                boxShadow:
                  '0 10px 22px -8px rgba(15,23,42,0.16), inset 0 2px 5px rgba(255,255,255,1)',
              }}
            />
            <div
              aria-hidden="true"
              className="gelatin-blob pointer-events-none absolute top-14 left-4 w-6 h-6 border border-white bg-white/85"
              style={{
                animationDelay: '3.2s',
                boxShadow:
                  '0 8px 16px -6px rgba(15,23,42,0.14), inset 0 2px 4px rgba(255,255,255,1)',
              }}
            />

            <button
              type="button"
              aria-label="Toca la mostra de gelatina transparent"
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setOrbGloss((prev) => ({
                  ...prev,
                  x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
                  y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
                }));
              }}
              onClick={() => {
                const nextTickles = orbGloss.tickles + 1;
                setOrbGloss((prev) => ({
                  ...prev,
                  squished: true,
                  tickles: nextTickles,
                }));
                if (nextTickles >= 10 && onTriggerErrorPreview) {
                  onTriggerErrorPreview(999);
                }
                setTimeout(() => setOrbGloss((prev) => ({ ...prev, squished: false })), 560);
              }}
              className={`gelatin-blob gelatin-mega-squish relative -mt-12 w-56 h-56 sm:w-60 sm:h-60 overflow-hidden flex flex-col items-center justify-center p-7 text-center cursor-pointer border-2 border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 ${
                orbGloss.squished ? 'animate-jelly-pop' : ''
              }`}
              style={{
                background: `radial-gradient(210px circle at ${orbGloss.x}% ${orbGloss.y}%, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.72) 45%, rgba(226,232,240,0.22) 76%, rgba(255,255,255,0.86) 100%)`,
                boxShadow:
                  '0 34px 70px -22px rgba(15, 23, 42, 0.22), 0 8px 20px -6px rgba(15, 23, 42, 0.08), inset 0 7px 14px rgba(255,255,255,1), inset 0 -16px 30px rgba(203,213,225,0.34)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-10 right-12 h-9 rounded-full opacity-90"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)',
                  transform: 'rotate(-8deg)',
                }}
              />
              <Sparkles
                className="relative w-7 h-7 text-slate-950 mb-2"
                aria-hidden="true"
              />
              <span className="relative font-display text-base font-extrabold text-slate-950">
                Espai obert i gelatinós
              </span>
              <span className="relative text-xs font-medium text-slate-700 mt-1 max-w-[185px]">
                {blobCaption}
              </span>
            </button>
          </div>
        </section>

        {/* Interactive Humorous Situations Deck */}
        <section
          id="situacions"
          className="gelatin-white-surface rounded-[34px] p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <img src={`${import.meta.env.BASE_URL}il/projectai-situat.webp`} alt="" width={800} height={566} loading="lazy" className="w-full max-w-[220px] rounded-2xl" />
            <div className="md:flex-1">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
                Situacions absurdes de cada dia (resoltes en gelatina)
              </h2>
              <p className="text-xs text-slate-600">
                Tria quina catàstrofe d’oficina t’ha passat avui i comprova què passa aquí dins.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ABSURD_SITUATIONS.map((sit, idx) => (
                <button
                  key={sit.id}
                  type="button"
                  onClick={() => setActiveSituationIdx(idx)}
                  aria-pressed={activeSituationIdx === idx}
                  className={`gelatin-squish px-3 py-1.5 rounded-xl text-xs font-semibold font-mono-tabular cursor-pointer border transition-colors ${
                    activeSituationIdx === idx
                      ? 'bg-slate-950 text-white border-transparent'
                      : 'bg-white/80 text-slate-700 border-slate-200/80 hover:text-slate-950'
                  }`}
                >
                  {sit.time}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-5 items-center pt-1">
            <div className="rounded-[24px] bg-white/80 border border-white p-6 space-y-2 shadow-sm">
              <p className="text-xs font-mono-tabular font-semibold text-slate-500">
                {currentSituation.time}
              </p>
              <h3 className="font-display text-xl font-extrabold text-slate-950 leading-snug">
                {currentSituation.title}
              </h3>
            </div>
            <div className="rounded-[24px] bg-slate-50/75 border border-white p-6 space-y-2">
              <p className="text-xs font-bold text-slate-950">Solució en vidre transparent</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {currentSituation.punchline}
              </p>
            </div>
          </div>
        </section>

        {/* Visual Capabilities Bento Grid */}
        <section id="capacitats" className="space-y-5">
          <div className="gelatin-white-surface rounded-[26px] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
              Menys clics absurds, més feina visual
            </h2>
            <p className="text-xs font-medium text-slate-600">
              Galàxia visual, espai blanc net, fitxers visibles, editor en directe i botons d’IA
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="md:col-span-2 gelatin-white-surface gelatin-mega-squish rounded-[30px] p-7 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>01. Arrossegament visual i galàxia</span>
                <Move className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-950">
                Posa tasques en òrbita o mou-les com post-its de vidre pur
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 max-w-2xl">
                Obre un projecte i tria entre el tauler dinàmic en blanc o la constel·lació en
                òrbita: arrossega targetes de «Per fer» a «En curs» i «Fet», deixa caure arxius i
                fusiona projectes arrossegant l’un damunt l’altre.
              </p>
            </article>

            <article
              id="editor-fitxers"
              className="gelatin-white-surface gelatin-mega-squish rounded-[30px] p-7 space-y-3"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>02. Fitxers visibles i editor</span>
                <FileCode2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-950">
                Res amagat dins carpetes misterioses
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                Imatges, codi i notes es veuen al moment al mur del projecte, al costat d’un
                editor en viu que desa cada paraula sense botó de guardar.
              </p>
            </article>

            <article
              id="versions"
              className="gelatin-white-surface gelatin-mega-squish rounded-[30px] p-7 space-y-3"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>03. Control de versions</span>
                <GitBranch className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-950">
                Màquina del temps per quan la lies
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                Desa instantànies etiquetades i restaura tot el tauler, els fitxers i els
                documents en un clic si l’experiment ha anat massa lluny.
              </p>
            </article>

            <article
              id="botons-ia"
              className="md:col-span-2 gelatin-white-surface gelatin-mega-squish rounded-[30px] p-7 space-y-3"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>04. Botons directes de La Gelatina IA</span>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-950">
                Cap xat infinit: botons concrets que executen feina real
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 max-w-2xl">
                Prem «3 fites en blanc», «Document en blanc», «Organitzar tauler» o «Desar
                versió amb resum» i mira com treballa al moment dins el teu projecte sense APIs.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-8 pt-4">
        <div className="gelatin-white-surface rounded-[26px] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setFooterClicks((c) => c + 1)}
            className="flex items-center gap-2 text-xs font-medium text-slate-700 text-left cursor-pointer"
          >
            <Layers3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {footerClicks >= 3
                ? 'Ssshhh... has trobat el peu de pàgina amb sentit de l’humor.'
                : 'Projectai · Vidre gelatinós transparent i Mona Sans'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton />
            {onTriggerErrorPreview && (
              <>
                <button
                  type="button"
                  onClick={() => onTriggerErrorPreview(404)}
                  className="text-xs font-medium text-slate-600 hover:underline cursor-pointer"
                >
                  Error 404
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerErrorPreview(418)}
                  className="text-xs font-medium text-slate-600 hover:underline cursor-pointer"
                >
                  Error 418
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerErrorPreview(500)}
                  className="text-xs font-medium text-slate-600 hover:underline cursor-pointer"
                >
                  Error 500
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="gelatin-mega-squish px-4 py-1.5 rounded-xl bg-slate-950 text-white text-xs font-bold cursor-pointer"
            >
              Entrar a l’espai
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
