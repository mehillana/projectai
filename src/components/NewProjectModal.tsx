import React, { useState } from 'react';
import { X } from 'lucide-react';
import { FOLDER_TINTS, Folder, ProjectPriority } from '../utils/projectaiStore';

interface NewProjectModalProps {
  folders: Folder[];
  defaultFolderId: string | null;
  onClose: () => void;
  onCreate: (input: {
    title: string;
    summary: string;
    folderId: string | null;
    priority: ProjectPriority;
    dueDate: string;
    tintHex: string;
    initialTasks: string[];
  }) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  folders,
  defaultFolderId,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [folderId, setFolderId] = useState<string>(defaultFolderId ?? '');
  const [priority, setPriority] = useState<ProjectPriority>('medium');
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [tintHex, setTintHex] = useState(FOLDER_TINTS[0].hex);
  const [tasksText, setTasksText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('El títol del projecte és obligatori.');
      return;
    }
    const initialTasks = tasksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    onCreate({
      title: title.trim(),
      summary: summary.trim(),
      folderId: folderId || null,
      priority,
      dueDate,
      tintHex,
      initialTasks,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="gelatin-surface-strong rounded-[32px] w-full max-w-lg p-6 space-y-4 animate-jelly-pop"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="new-project-title"
            className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white"
          >
            Nou projecte
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tancar formulari"
            className="gelatin-squish h-8 w-8 rounded-full bg-white/60 dark:bg-white/15 flex items-center justify-center text-slate-900 dark:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="np-title"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              Títol del projecte
            </label>
            <input
              id="np-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ex: Redisseny Portal Clients"
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/40 dark:focus:ring-white/40"
            />
            {error && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="np-summary"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              Objectiu breu
            </label>
            <input
              id="np-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Què vols aconseguir amb aquest projecte?"
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/40 dark:focus:ring-white/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="np-folder"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Carpeta
              </label>
              <select
                id="np-folder"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white"
              >
                <option value="">Sense carpeta</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="np-priority"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Prioritat
              </label>
              <select
                id="np-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                className="w-full px-2.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white"
              >
                <option value="high">Alta</option>
                <option value="medium">Mitjana</option>
                <option value="low">Baixa</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="np-date"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Data objectiu
              </label>
              <input
                id="np-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              Color del projecte
            </span>
            <div className="flex items-center gap-2" role="radiogroup" aria-label="Color del projecte">
              {FOLDER_TINTS.map((t) => (
                <button
                  key={t.hex}
                  type="button"
                  role="radio"
                  aria-label={t.label}
                  aria-checked={tintHex === t.hex}
                  onClick={() => setTintHex(t.hex)}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                    tintHex === t.hex
                      ? 'scale-115 ring-2 ring-slate-900 dark:ring-white ring-offset-1'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: t.hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="np-tasks"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              Tasques inicials (una per línia)
            </label>
            <textarea
              id="np-tasks"
              rows={3}
              value={tasksText}
              onChange={(e) => setTasksText(e.target.value)}
              placeholder={'Definir abast\nCrear prototip\nRevisar resultat'}
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/40 dark:focus:ring-white/40"
            />
          </div>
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
            Crear projecte
          </button>
        </div>
      </form>
    </div>
  );
};
