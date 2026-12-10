import React, { useState } from 'react';
import { GitMerge, X } from 'lucide-react';
import { Folder, Project } from '../utils/projectaiStore';

interface MergeModalProps {
  selectedProjects: Project[];
  folders: Folder[];
  onClose: () => void;
  onConfirmMerge: (options: {
    sourceIds: string[];
    newTitle: string;
    targetFolderId: string | null;
    removeOriginals: boolean;
  }) => void;
}

export const MergeModal: React.FC<MergeModalProps> = ({
  selectedProjects,
  folders,
  onClose,
  onConfirmMerge,
}) => {
  const defaultTitle = selectedProjects.map((p) => p.title).join(' + ');
  const [newTitle, setNewTitle] = useState(defaultTitle);
  const [targetFolderId, setTargetFolderId] = useState<string>(
    selectedProjects[0]?.folderId ?? ''
  );
  const [removeOriginals, setRemoveOriginals] = useState(true);
  const [error, setError] = useState('');
  const [isCoalescing, setIsCoalescing] = useState(false);

  const totalTasks = selectedProjects.reduce((acc, p) => acc + p.tasks.length, 0);
  const totalLogs = selectedProjects.reduce((acc, p) => acc + p.logs.length, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setError('Introdueix un nom per al projecte fusionat.');
      return;
    }
    setIsCoalescing(true);
    setTimeout(() => {
      onConfirmMerge({
        sourceIds: selectedProjects.map((p) => p.id),
        newTitle: newTitle.trim(),
        targetFolderId: targetFolderId || null,
        removeOriginals,
      });
    }, 260);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="merge-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="gelatin-surface-strong rounded-[32px] w-full max-w-lg p-6 space-y-5 animate-jelly-pop"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <GitMerge className="w-5 h-5 text-slate-900 dark:text-white" aria-hidden="true" />
            <h2
              id="merge-modal-title"
              className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white"
            >
              Fusionar projectes en gelatina
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tancar fusió"
            className="gelatin-squish h-8 w-8 rounded-full bg-white/60 dark:bg-white/15 flex items-center justify-center text-slate-900 dark:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive SVG Gooey Coalescing Gelatin Preview */}
        <div className="relative h-28 rounded-2xl bg-white/35 dark:bg-slate-950/35 border border-white/65 dark:border-white/15 flex items-center justify-center overflow-hidden shadow-inner">
          <div
            className="relative w-full h-full flex items-center justify-center -translate-y-2"
            style={{ filter: 'url(#gelatin-gooey)' }}
          >
            <div
              className="w-14 h-14 rounded-full transition-transform duration-500 ease-out border border-white/85"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.65), rgba(255,255,255,0.12))',
                boxShadow: 'inset 0 2px 5px rgba(255,255,255,0.9)',
                transform: isCoalescing ? 'translateX(12px) scale(1.2)' : 'translateX(-8px)',
              }}
            />
            <div
              className="w-14 h-14 rounded-full transition-transform duration-500 ease-out border border-white/85"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.65), rgba(255,255,255,0.12))',
                boxShadow: 'inset 0 2px 5px rgba(255,255,255,0.9)',
                transform: isCoalescing ? 'translateX(-12px) scale(1.2)' : 'translateX(8px)',
              }}
            />
          </div>
          <span className="pointer-events-none absolute bottom-2 text-[11px] font-medium text-slate-800 dark:text-slate-200 font-mono-tabular">
            {selectedProjects.length} projectes · {totalTasks} tasques · {totalLogs} registres
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="merge-title"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              Nom del projecte resultant
            </label>
            <input
              id="merge-title"
              type="text"
              value={newTitle}
              onChange={(e) => {
                setNewTitle(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900/40 dark:focus:ring-white/40"
            />
            {error && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="merge-folder"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              Carpeta de destí
            </label>
            <select
              id="merge-folder"
              value={targetFolderId}
              onChange={(e) => setTargetFolderId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="">Sense carpeta</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={removeOriginals}
              onChange={(e) => setRemoveOriginals(e.target.checked)}
              className="rounded border-slate-400 text-slate-900 focus:ring-slate-900/40"
            />
            <span>Consolidar i eliminar els projectes originals després de fusionar</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="gelatin-squish px-4 py-2 rounded-xl bg-white/55 dark:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            Cancel·lar
          </button>
          <button
            type="submit"
            className="gelatin-squish px-4 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
          >
            Confirmar fusió
          </button>
        </div>
      </form>
    </div>
  );
};
