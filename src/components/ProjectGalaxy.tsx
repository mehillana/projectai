import React, { useMemo, useState } from 'react';
import { FileCode2, FileText, RotateCw, Sparkles } from 'lucide-react';
import {
  Project,
  TaskColumn,
  computeProjectProgress,
  getTaskColumn,
} from '../utils/projectaiStore';

interface ProjectGalaxyProps {
  project: Project;
  onSelectTaskAdvance: (taskId: string, nextCol: TaskColumn) => void;
  onSelectDoc: (docId: string) => void;
}

interface GalaxyNode {
  id: string;
  kind: 'task' | 'doc' | 'file';
  label: string;
  sublabel: string;
  xPercent: number;
  yPercent: number;
  column?: TaskColumn;
  docId?: string;
}

export const ProjectGalaxy: React.FC<ProjectGalaxyProps> = ({
  project,
  onSelectTaskAdvance,
  onSelectDoc,
}) => {
  const [coreWiggle, setCoreWiggle] = useState(0);
  const [orbitFilter, setOrbitFilter] = useState<'all' | 'task' | 'doc' | 'file'>('all');
  const [orbitAngleOffset, setOrbitAngleOffset] = useState(0);
  const progress = computeProjectProgress(project);

  const nodes = useMemo<GalaxyNode[]>(() => {
    const items: GalaxyNode[] = [];

    // Ring 1 (Inner orbit, r = 24%): Doing tasks & docs
    const innerItems: Array<
      | { kind: 'task'; id: string; title: string; col: TaskColumn }
      | { kind: 'doc'; id: string; title: string }
    > = [
      ...(orbitFilter === 'all' || orbitFilter === 'task'
        ? project.tasks
            .filter((t) => getTaskColumn(t) === 'doing')
            .map((t) => ({ kind: 'task' as const, id: t.id, title: t.title, col: 'doing' as const }))
        : []),
      ...(orbitFilter === 'all' || orbitFilter === 'doc'
        ? project.docs.map((d) => ({ kind: 'doc' as const, id: d.id, title: d.title }))
        : []),
    ];

    innerItems.forEach((item, idx) => {
      const angle =
        (idx / Math.max(innerItems.length, 1)) * Math.PI * 2 - Math.PI / 2 + orbitAngleOffset;
      const r = 24;
      items.push({
        id: item.id,
        kind: item.kind,
        label: item.title,
        sublabel: item.kind === 'doc' ? 'Document' : 'En curs · clic per completar',
        xPercent: 50 + Math.cos(angle) * r,
        yPercent: 50 + Math.sin(angle) * r,
        column: item.kind === 'task' ? item.col : undefined,
        docId: item.kind === 'doc' ? item.id : undefined,
      });
    });

    // Ring 2 (Middle orbit, r = 38%): Todo & Done tasks
    const middleTasks =
      orbitFilter === 'all' || orbitFilter === 'task'
        ? project.tasks.filter((t) => getTaskColumn(t) !== 'doing')
        : [];
    middleTasks.forEach((t, idx) => {
      const col = getTaskColumn(t);
      const angle =
        (idx / Math.max(middleTasks.length, 1)) * Math.PI * 2 + 0.35 - orbitAngleOffset * 0.7;
      const r = 38;
      items.push({
        id: t.id,
        kind: 'task',
        label: t.title,
        sublabel: col === 'done' ? 'Fet · clic per reobrir' : 'Per fer · clic per començar',
        xPercent: 50 + Math.cos(angle) * r * 1.15,
        yPercent: 50 + Math.sin(angle) * r,
        column: col,
      });
    });

    // Ring 3 (Outer satellites, r = 45%): Visible Files
    const visibleFiles =
      orbitFilter === 'all' || orbitFilter === 'file' ? project.files.slice(0, 8) : [];
    visibleFiles.forEach((f, idx) => {
      const angle =
        (idx / Math.max(visibleFiles.length, 1)) * Math.PI * 2 + 0.8 + orbitAngleOffset * 0.5;
      items.push({
        id: f.id,
        kind: 'file',
        label: f.name,
        sublabel: 'Fitxer visible',
        xPercent: 50 + Math.cos(angle) * 44,
        yPercent: 50 + Math.sin(angle) * 43,
      });
    });

    return items;
  }, [project.tasks, project.docs, project.files, orbitFilter, orbitAngleOffset]);

  const planetQuip =
    coreWiggle >= 3
      ? 'Compte, que mareges els satèl·lits!'
      : nodes.length === 0
        ? 'Galàxia neta en blanc: afegeix tasques, fitxers o documents.'
        : `${nodes.length} cossos en òrbita · toca qualsevol node per interactuar`;

  return (
    <div
      data-testid="project-galaxy-canvas"
      className="gelatin-surface rounded-[32px] p-5 sm:p-7 space-y-4 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Constel·lació del projecte</span>
          </h2>
          <p className="text-xs text-slate-800/75 dark:text-slate-200/75">{planetQuip}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filtrar òrbites"
            className="flex items-center gap-0.5 p-1 rounded-xl bg-white/45 dark:bg-slate-950/45 border border-white/60 dark:border-white/15"
          >
            {(
              [
                { id: 'all', label: 'Tot' },
                { id: 'task', label: 'Tasques' },
                { id: 'doc', label: 'Docs' },
                { id: 'file', label: 'Fitxers' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOrbitFilter(f.id)}
                aria-pressed={orbitFilter === f.id}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  orbitFilter === f.id
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="galaxy-spin-btn"
            onClick={() => {
              setOrbitAngleOffset((a) => a + Math.PI / 4);
              setCoreWiggle((w) => w + 1);
            }}
            className="gelatin-squish px-2.5 py-1.5 rounded-xl bg-white/65 dark:bg-white/15 border border-white/75 dark:border-white/20 text-[11px] font-bold text-slate-950 dark:text-white flex items-center gap-1 cursor-pointer"
          >
            <RotateCw className="w-3 h-3" aria-hidden="true" />
            <span>Rotar òrbites</span>
          </button>

          <span className="text-xs font-mono-tabular text-slate-700 dark:text-slate-300 hidden sm:inline">
            {project.tasks.length} tasques · {project.files.length} fitxers · {project.docs.length} docs
          </span>
        </div>
      </div>

      {/* Luminous Orbital Space */}
      <div className="relative w-full h-[380px] sm:h-[430px] rounded-[28px] bg-white/55 dark:bg-slate-950/55 border border-white/80 dark:border-white/15 overflow-hidden">
        {/* Crisp Concentric Orbital Rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 440"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
        >
          <ellipse
            cx="400"
            cy="220"
            rx="125"
            ry="105"
            fill="none"
            stroke="currentColor"
            strokeDasharray="4 6"
            className="text-slate-400/50 dark:text-white/20"
          />
          <ellipse
            cx="400"
            cy="220"
            rx="240"
            ry="165"
            fill="none"
            stroke="currentColor"
            strokeDasharray="3 7"
            className="text-slate-400/45 dark:text-white/15"
          />
          <ellipse
            cx="400"
            cy="220"
            rx="345"
            ry="200"
            fill="none"
            stroke="currentColor"
            className="text-slate-400/30 dark:text-white/10"
          />
        </svg>

        {/* Central Gelatin Core Planet */}
        <button
          type="button"
          onClick={() => setCoreWiggle((w) => w + 1)}
          aria-label={`Nucli galàctic de ${project.title}`}
          className={`gelatin-blob gelatin-squish absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 sm:w-40 sm:h-40 px-4 flex flex-col items-center justify-center text-center border-2 border-white/90 dark:border-white/35 cursor-pointer z-10 ${
            coreWiggle > 0 ? 'animate-jelly-pop' : ''
          }`}
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.92), rgba(255,255,255,0.28) 58%, rgba(255,255,255,0.45))',
            boxShadow:
              '0 24px 52px -14px rgba(15,23,42,0.18), inset 0 4px 10px rgba(255,255,255,0.98)',
          }}
        >
          <span className="font-mono-tabular text-[11px] font-bold text-slate-700 dark:text-slate-200">
            {progress.percent}% · {project.versions[0]?.tag ?? 'v1.0'}
          </span>
          <span className="font-display text-sm font-extrabold text-slate-950 dark:text-white leading-tight line-clamp-2 mt-0.5">
            {project.title}
          </span>
        </button>

        {/* Orbital Nodes */}
        {nodes.map((node) => {
          const nextCol: TaskColumn =
            node.column === 'todo' ? 'doing' : node.column === 'doing' ? 'done' : 'todo';
          return (
            <button
              key={`${node.kind}-${node.id}`}
              type="button"
              onClick={() => {
                if (node.kind === 'task') {
                  onSelectTaskAdvance(node.id, nextCol);
                } else if (node.kind === 'doc' && node.docId) {
                  onSelectDoc(node.docId);
                }
              }}
              title={`${node.label} — ${node.sublabel}`}
              style={{
                left: `${Math.min(89, Math.max(11, node.xPercent))}%`,
                top: `${Math.min(86, Math.max(14, node.yPercent))}%`,
              }}
              className={`gelatin-squish absolute -translate-x-1/2 -translate-y-1/2 max-w-[155px] px-3 py-2 rounded-2xl border text-left cursor-pointer backdrop-blur-md transition-transform z-20 ${
                node.column === 'done'
                  ? 'bg-white/50 dark:bg-slate-900/50 border-white/60 dark:border-white/15 opacity-70'
                  : 'bg-white/85 dark:bg-slate-900/80 border-white/90 dark:border-white/25 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {node.kind === 'doc' ? (
                  <FileText className="w-3 h-3 shrink-0 text-slate-700 dark:text-slate-200" aria-hidden="true" />
                ) : node.kind === 'file' ? (
                  <FileCode2 className="w-3 h-3 shrink-0 text-slate-700 dark:text-slate-200" aria-hidden="true" />
                ) : null}
                <span
                  className={`text-[11px] font-bold truncate ${
                    node.column === 'done'
                      ? 'line-through text-slate-500 dark:text-slate-400'
                      : 'text-slate-950 dark:text-white'
                  }`}
                >
                  {node.label}
                </span>
              </div>
              <p className="text-[9px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                {node.sublabel}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
