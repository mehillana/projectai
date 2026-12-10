import React, { useState } from 'react';
import { Folder as FolderIcon, FolderOpen, Inbox, Layers, Plus, Trash2 } from 'lucide-react';
import { FOLDER_TINTS, Folder, Project } from '../utils/projectaiStore';

interface FolderSidebarProps {
  folders: Folder[];
  projects: Project[];
  activeFolderFilter: 'all' | 'unassigned' | string;
  onSelectFolder: (filter: 'all' | 'unassigned' | string) => void;
  onCreateFolder: (name: string, tintHex: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDropProjectToFolder: (projectId: string, folderId: string | null) => void;
}

export const FolderSidebar: React.FC<FolderSidebarProps> = ({
  folders,
  projects,
  activeFolderFilter,
  onSelectFolder,
  onCreateFolder,
  onDeleteFolder,
  onDropProjectToFolder,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTint, setNewTint] = useState(FOLDER_TINTS[0].hex);
  const [nameError, setNameError] = useState('');
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const unassignedCount = projects.filter((p) => p.folderId === null).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) {
      setNameError('Escriu un nom per a la carpeta.');
      return;
    }
    onCreateFolder(clean, newTint);
    setNewName('');
    setNameError('');
    setIsAdding(false);
  };

  const handleDragOver = (e: React.DragEvent, targetKey: string) => {
    if (e.dataTransfer.types.includes('application/x-projectai-id')) {
      e.preventDefault();
      setDragOverId(targetKey);
    }
  };

  const handleDrop = (e: React.DragEvent, folderId: string | null) => {
    const projectId = e.dataTransfer.getData('application/x-projectai-id');
    setDragOverId(null);
    if (projectId) {
      e.preventDefault();
      onDropProjectToFolder(projectId, folderId);
    }
  };

  return (
    <aside
      aria-label="Carpetes de projectes"
      className="gelatin-surface rounded-[28px] p-4 flex flex-col gap-4 h-fit lg:sticky lg:top-20"
    >
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
          Carpetes
        </h2>
        <button
          type="button"
          onClick={() => {
            setIsAdding((v) => !v);
            setNameError('');
          }}
          aria-label="Nova carpeta"
          aria-expanded={isAdding}
          className="gelatin-squish h-8 px-2.5 rounded-xl bg-white/55 dark:bg-white/12 hover:bg-white/80 dark:hover:bg-white/20 border border-white/60 dark:border-white/20 text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Nova</span>
        </button>
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="p-3 rounded-2xl bg-white/55 dark:bg-slate-900/55 border border-white/60 dark:border-white/15 space-y-2.5 animate-jelly-pop"
        >
          <label htmlFor="new-folder-name" className="sr-only">
            Nom de la carpeta
          </label>
          <input
            id="new-folder-name"
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (nameError) setNameError('');
            }}
            placeholder="Nom de la carpeta..."
            className="w-full px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-300/60 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/40 dark:focus:ring-white/40"
          />
          {nameError && (
            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
              {nameError}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Color de la carpeta">
              {FOLDER_TINTS.map((tint) => (
                <button
                  key={tint.hex}
                  type="button"
                  onClick={() => setNewTint(tint.hex)}
                  aria-label={tint.label}
                  aria-checked={newTint === tint.hex}
                  role="radio"
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    newTint === tint.hex
                      ? 'scale-115 ring-2 ring-slate-900 dark:ring-white ring-offset-1'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: tint.hex }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Crear
            </button>
          </div>
        </form>
      )}

      <nav aria-label="Filtre per carpeta" className="space-y-1">
        <button
          type="button"
          onClick={() => onSelectFolder('all')}
          aria-current={activeFolderFilter === 'all' ? 'page' : undefined}
          className={`gelatin-squish w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
            activeFolderFilter === 'all'
              ? 'bg-white/75 dark:bg-white/18 text-slate-950 dark:text-white shadow-sm border border-white/80 dark:border-white/25'
              : 'text-slate-800 dark:text-slate-200 hover:bg-white/35 dark:hover:bg-white/10 border border-transparent'
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Tots els projectes</span>
          </span>
          <span className="font-mono-tabular text-[11px] opacity-75">{projects.length}</span>
        </button>

        <div
          onDragOver={(e) => handleDragOver(e, 'unassigned')}
          onDragLeave={() => setDragOverId(null)}
          onDrop={(e) => handleDrop(e, null)}
        >
          <button
            type="button"
            onClick={() => onSelectFolder('unassigned')}
            aria-current={activeFolderFilter === 'unassigned' ? 'page' : undefined}
            className={`gelatin-squish w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
              dragOverId === 'unassigned'
                ? 'ring-2 ring-slate-900/60 dark:ring-white/70 bg-white/60 dark:bg-white/20'
                : activeFolderFilter === 'unassigned'
                  ? 'bg-white/75 dark:bg-white/18 text-slate-950 dark:text-white shadow-sm border border-white/80 dark:border-white/25'
                  : 'text-slate-800 dark:text-slate-200 hover:bg-white/35 dark:hover:bg-white/10 border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Inbox className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Sense carpeta</span>
            </span>
            <span className="font-mono-tabular text-[11px] opacity-75">{unassignedCount}</span>
          </button>
        </div>

        <div className="pt-2 border-t border-white/35 dark:border-white/12 space-y-1">
          {folders.map((folder) => {
            const count = projects.filter((p) => p.folderId === folder.id).length;
            const isActive = activeFolderFilter === folder.id;
            const isDropTarget = dragOverId === folder.id;
            return (
              <div
                key={folder.id}
                onDragOver={(e) => handleDragOver(e, folder.id)}
                onDragLeave={() => setDragOverId(null)}
                onDrop={(e) => handleDrop(e, folder.id)}
                className={`group flex items-center gap-1 rounded-2xl transition-colors ${
                  isDropTarget
                    ? 'ring-2 ring-slate-900/60 dark:ring-white/70 bg-white/60 dark:bg-white/20'
                    : isActive
                      ? 'bg-white/75 dark:bg-white/18 shadow-sm border border-white/80 dark:border-white/25'
                      : 'hover:bg-white/35 dark:hover:bg-white/10 border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectFolder(folder.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="gelatin-squish flex-1 flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer min-w-0"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                      style={{
                        backgroundColor: folder.tintHex,
                        boxShadow: `0 0 10px ${folder.tintHex}80, inset 0 1px 1px rgba(255,255,255,0.8)`,
                      }}
                      aria-hidden="true"
                    />
                    {isActive ? (
                      <FolderOpen className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    ) : (
                      <FolderIcon className="w-3.5 h-3.5 shrink-0 opacity-65" aria-hidden="true" />
                    )}
                    <span className="truncate">{folder.name}</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] opacity-75 ml-2">{count}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteFolder(folder.id)}
                  aria-label={`Eliminar carpeta ${folder.name}`}
                  className="opacity-65 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 mr-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </nav>

      <p className="px-1 text-[11px] leading-relaxed text-slate-700/85 dark:text-slate-300/80">
        Arrossega qualsevol projecte sobre una carpeta per organitzar-lo o sobre un altre projecte per fusionar-los.
      </p>
    </aside>
  );
};
