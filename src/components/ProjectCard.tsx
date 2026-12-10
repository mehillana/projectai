import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileCode2,
  FileText,
  GitMerge,
  PauseCircle,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { Folder, Project, computeProjectProgress } from '../utils/projectaiStore';

interface ProjectCardProps {
  project: Project;
  folder?: Folder;
  folders: Folder[];
  isMergeMode: boolean;
  isSelectedForMerge: boolean;
  onToggleMergeSelect: (projectId: string) => void;
  onOpenStudio: (projectId: string) => void;
  onMoveToFolder: (projectId: string, folderId: string | null) => void;
  onDragMergeDrop: (sourceProjectId: string, targetProjectId: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  folder,
  folders,
  isMergeMode,
  isSelectedForMerge,
  onToggleMergeSelect,
  onOpenStudio,
  onMoveToFolder,
  onDragMergeDrop,
}) => {
  const [pointerGloss, setPointerGloss] = useState({ x: 35, y: 20, active: false });
  const [isMergeDropTarget, setIsMergeDropTarget] = useState(false);
  const [isWobbling, setIsWobbling] = useState(false);

  const progress = computeProjectProgress(project);

  const statusMeta =
    project.status === 'completed'
      ? { label: 'Completat', Icon: CheckCircle2, colorClass: 'text-emerald-700 dark:text-emerald-300' }
      : project.status === 'paused'
        ? { label: 'En pausa', Icon: PauseCircle, colorClass: 'text-amber-700 dark:text-amber-300' }
        : { label: 'Actiu', Icon: PlayCircle, colorClass: 'text-slate-900 dark:text-white' };

  const StatusIcon = statusMeta.Icon;

  const visibleImages = project.files.filter(
    (f) => f.mimeType.startsWith('image/') && Boolean(f.dataUrl)
  );
  const visiblePreviews = project.files.slice(0, 3);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/x-projectai-id', project.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('application/x-projectai-id')) {
      e.preventDefault();
      setIsMergeDropTarget(true);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    const sourceId = e.dataTransfer.getData('application/x-projectai-id');
    setIsMergeDropTarget(false);
    if (sourceId && sourceId !== project.id) {
      e.preventDefault();
      onDragMergeDrop(sourceId, project.id);
    }
  };

  return (
    <article
      draggable={!isMergeMode}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsMergeDropTarget(false)}
      onDrop={handleDrop}
      onPointerDown={() => {
        setIsWobbling(true);
        setTimeout(() => setIsWobbling(false), 560);
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPointerGloss({
          x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
          y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
          active: true,
        });
      }}
      onPointerLeave={() => setPointerGloss((prev) => ({ ...prev, active: false }))}
      data-testid={`project-card-${project.id}`}
      className={`relative gelatin-surface gelatin-squish rounded-[28px] p-5 flex flex-col justify-between gap-3.5 overflow-hidden ${
        isWobbling ? 'animate-jelly-pop' : ''
      } ${
        isSelectedForMerge
          ? 'ring-2 ring-slate-950 dark:ring-white scale-[1.01]'
          : isMergeDropTarget
            ? 'ring-2 ring-emerald-500 scale-[1.02]'
            : ''
      }`}
    >
      {/* Dynamic Gelatin Specular Caustic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pointerGloss.active ? 0.9 : 0.45,
          background: `radial-gradient(290px circle at ${pointerGloss.x}% ${pointerGloss.y}%, rgba(255,255,255,0.52), transparent 62%)`,
        }}
      />

      {isMergeDropTarget && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-white/40 dark:bg-slate-950/50 backdrop-blur-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
            <GitMerge className="w-4 h-4" aria-hidden="true" />
            <span>Deixa anar per fusionar</span>
          </div>
        </div>
      )}

      {/* Card Header */}
      <div className="relative z-10 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-800/85 dark:text-slate-200/85 font-medium truncate">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: folder?.tintHex ?? project.tintHex,
              }}
              aria-hidden="true"
            />
            <span className="truncate">{folder ? folder.name : 'Sense carpeta'}</span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span className="font-mono-tabular shrink-0 flex items-center gap-1">
              <Clock className="w-3 h-3 opacity-70" aria-hidden="true" />
              {project.dueDate}
            </span>
          </div>

          <span className={`flex items-center gap-1 font-semibold shrink-0 ${statusMeta.colorClass}`}>
            <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => (isMergeMode ? onToggleMergeSelect(project.id) : onOpenStudio(project.id))}
          className="text-left w-full group cursor-pointer"
        >
          <h3 className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white leading-snug group-hover:underline">
            {project.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-800/85 dark:text-slate-200/80 line-clamp-2 mt-1">
            {project.summary}
          </p>
        </button>

        {project.mergedFromTitles && project.mergedFromTitles.length > 0 && (
          <p className="text-[11px] font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1">
            <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Fusionat de {project.mergedFromTitles.join(' + ')}
            </span>
          </p>
        )}
      </div>

      {/* Visible Files & Docs Preview Directly on the Card */}
      {(visibleImages.length > 0 || visiblePreviews.length > 0 || project.docs.length > 0) && (
        <div className="relative z-10 space-y-2">
          {visibleImages.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5">
              {visibleImages.slice(0, 2).map((img) => (
                <div
                  key={img.id}
                  className="h-20 rounded-xl overflow-hidden bg-white/40 dark:bg-slate-950/40 border border-white/60 dark:border-white/15"
                >
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {visiblePreviews.length > 0 && (
            <div className="space-y-1">
              {visiblePreviews.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-1.5 text-[11px] text-slate-900 dark:text-slate-100 bg-white/45 dark:bg-slate-950/35 px-2.5 py-1 rounded-lg truncate"
                >
                  <FileCode2 className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
                  <span className="truncate font-medium">{f.name}</span>
                </div>
              ))}
            </div>
          )}

          {project.docs.length > 0 && visiblePreviews.length === 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-900 dark:text-slate-100 bg-white/45 dark:bg-slate-950/35 px-2.5 py-1.5 rounded-lg truncate">
              <FileText className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
              <span className="truncate font-medium">
                {project.docs[0].title}: {project.docs[0].content.slice(0, 48)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Progress */}
      <div className="relative z-10 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-800/80 dark:text-slate-200/80 font-mono-tabular">
          <span>
            {project.versions[0]?.tag ?? 'v1.0'} · {project.files.length} fitxers · {project.docs.length} docs
          </span>
          <span className="font-semibold text-slate-950 dark:text-white">
            {progress.done}/{progress.total} · {progress.percent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progrés de ${project.title}`}
          className="h-2.5 w-full rounded-full bg-white/45 dark:bg-slate-950/45 border border-white/60 dark:border-white/15 overflow-hidden p-0.5"
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.max(progress.percent, progress.total > 0 && progress.done > 0 ? 8 : 0)}%`,
              background: `linear-gradient(90deg, ${project.tintHex}cc, ${project.tintHex})`,
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/40 dark:border-white/12">
        {isMergeMode ? (
          <button
            type="button"
            onClick={() => onToggleMergeSelect(project.id)}
            aria-pressed={isSelectedForMerge}
            className={`gelatin-squish w-full py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              isSelectedForMerge
                ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950'
                : 'bg-white/60 dark:bg-white/15 text-slate-900 dark:text-white hover:bg-white/80'
            }`}
          >
            {isSelectedForMerge ? 'Seleccionat per fusionar' : 'Seleccionar per fusionar'}
          </button>
        ) : (
          <>
            <label htmlFor={`folder-select-${project.id}`} className="sr-only">
              Carpeta per a {project.title}
            </label>
            <select
              id={`folder-select-${project.id}`}
              value={project.folderId ?? ''}
              onChange={(e) => onMoveToFolder(project.id, e.target.value || null)}
              className="max-w-[135px] px-2.5 py-1.5 rounded-xl bg-white/55 dark:bg-slate-950/45 border border-white/60 dark:border-white/15 text-[11px] font-medium text-slate-900 dark:text-white truncate cursor-pointer focus:outline-none"
            >
              <option value="">Sense carpeta</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onOpenStudio(project.id)}
              className="gelatin-squish px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Obrir estudi
            </button>
          </>
        )}
      </div>
    </article>
  );
};
