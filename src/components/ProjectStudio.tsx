import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FileText,
  GitBranch,
  GripVertical,
  Heading2,
  Link2,
  ListChecks,
  ListPlus,
  Orbit,
  Pause,
  PenLine,
  Play,
  Plus,
  Quote,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  Folder,
  GelatinAiAction,
  Project,
  TaskColumn,
  computeProjectProgress,
  formatBytes,
  formatNextVersionTag,
  getTaskColumn,
} from '../utils/projectaiStore';
import { getSecretTitleWhisper } from '../utils/secretEasterEggs';
import {
  NaturalActionType,
  projectToSnapshot,
  runGelatinNaturalAction,
} from '../utils/gelatinNaturalEngine';
import { ProjectGalaxy } from './ProjectGalaxy';

export type StudioAiButtonAction = Extract<
  NaturalActionType,
  'generate_tasks' | 'write_doc' | 'organize_board' | 'summarize_version'
>;

interface ProjectStudioProps {
  project: Project;
  folders: Folder[];
  selectedDocId: string | null;
  onSelectDocId: (docId: string | null) => void;
  onBackToGrid: () => void;
  onUpdateProject: (updated: Project) => void;
  onMoveTaskToColumn: (
    projectId: string,
    taskId: string,
    column: TaskColumn,
    targetTaskId?: string
  ) => void;
  onAddTask: (projectId: string, title: string, column?: TaskColumn) => void;
  onRenameTask: (projectId: string, taskId: string, newTitle: string) => void;
  onDeleteTask: (projectId: string, taskId: string) => void;
  onAddLog: (projectId: string, text: string) => void;
  onAddFile: (
    projectId: string,
    file: {
      name: string;
      sizeBytes: number;
      mimeType: string;
      dataUrl?: string;
      textPreview?: string;
    }
  ) => void;
  onRemoveFile: (projectId: string, fileId: string) => void;
  onReorderFiles: (projectId: string, sourceFileId: string, targetFileId: string) => void;
  onAddDoc: (projectId: string, title: string, content: string) => void;
  onUpdateDocFull: (
    projectId: string,
    docId: string,
    patch: { title?: string; content?: string }
  ) => void;
  onDeleteDoc: (projectId: string, docId: string) => void;
  onCreateVersion: (projectId: string, message: string, customTag?: string) => void;
  onRestoreVersion: (projectId: string, versionId: string) => void;
  onAddLink: (projectId: string, label: string, url: string) => boolean;
  onRemoveLink: (projectId: string, linkId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onExecuteAiActions: (actions: GelatinAiAction[]) => string[];
  onTriggerErrorPreview?: (code: number) => void;
}

const COLUMNS: { id: TaskColumn; title: string; hint: string }[] = [
  { id: 'todo', title: 'Per fer', hint: 'Coses que dius que faràs dilluns.' },
  { id: 'doing', title: 'En curs', hint: 'Aquí és on fingeixes que avances.' },
  { id: 'done', title: 'Fet', hint: 'Victòries certificades. O quasi.' },
];

export const ProjectStudio: React.FC<ProjectStudioProps> = ({
  project,
  folders,
  selectedDocId,
  onSelectDocId,
  onBackToGrid,
  onUpdateProject,
  onMoveTaskToColumn,
  onAddTask,
  onRenameTask,
  onDeleteTask,
  onAddLog,
  onAddFile,
  onRemoveFile,
  onReorderFiles,
  onAddDoc,
  onUpdateDocFull,
  onDeleteDoc,
  onCreateVersion,
  onRestoreVersion,
  onAddLink,
  onRemoveLink,
  onDeleteProject,
  onExecuteAiActions,
  onTriggerErrorPreview,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskColumn, setNewTaskColumn] = useState<TaskColumn>('todo');
  const [dragOverCol, setDragOverCol] = useState<TaskColumn | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [visualLayoutMode, setVisualLayoutMode] = useState<'galaxy' | 'clean'>('galaxy');

  // Visible files drag-and-drop upload & reorder
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFileDropZoneActive, setIsFileDropZoneActive] = useState(false);
  const [draggingFileId, setDraggingFileId] = useState<string | null>(null);
  const [fileFeedback, setFileFeedback] = useState('');

  // Live Document Editor state
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const editorTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Versions, Links & Logs
  const [versionMessage, setVersionMessage] = useState('');
  const [versionTag, setVersionTag] = useState('');
  const [versionFeedback, setVersionFeedback] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');
  const [newLogText, setNewLogText] = useState('');

  // Zero-API Natural-Language Engine + 1-Click Action Buttons
  const [aiFocusHint, setAiFocusHint] = useState('');
  const [aiResult, setAiResult] = useState<{ reply: string; summaries: string[] } | null>(
    null
  );

  // Inline task editing
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState('');

  // Gelatin Focus Timer (25:00) + secret error tap counter
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [progressTaps, setProgressTaps] = useState(0);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  useEffect(() => {
    if (focusRunning && focusSeconds === 0) {
      setFocusRunning(false);
    }
  }, [focusRunning, focusSeconds]);

  const activeDoc =
    project.docs.find((d) => d.id === selectedDocId) ?? project.docs[0] ?? null;

  useEffect(() => {
    if (!activeDoc && project.docs.length > 0) {
      onSelectDocId(project.docs[0].id);
    }
  }, [activeDoc, project.docs, onSelectDocId]);

  const progress = computeProjectProgress(project);
  const suggestedTag = formatNextVersionTag(project.versions);
  const secretWhisper = getSecretTitleWhisper(project.title);

  const ingestFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    for (const file of files) {
      const isText =
        file.type.startsWith('text/') ||
        /\.(md|txt|json|csv|ts|tsx|js|jsx|css|html|svg|yml|yaml)$/i.test(file.name);

      let textPreview: string | undefined;
      let dataUrl: string | undefined;

      if (isText && file.size <= 300_000) {
        textPreview = (await file.text()).slice(0, 3000);
      }
      if (file.size <= 600_000) {
        dataUrl = await new Promise<string | undefined>((resolve) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve(typeof reader.result === 'string' ? reader.result : undefined);
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(file);
        });
      }

      onAddFile(project.id, {
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        textPreview,
        dataUrl,
      });
    }

    setFileFeedback(
      `${files.length} ${files.length === 1 ? 'fitxer afegit' : 'fitxers afegits'} visualment.`
    );
    setTimeout(() => setFileFeedback(''), 2600);
  };

  const handleCreateDocQuick = () => {
    const count = project.docs.length + 1;
    onAddDoc(project.id, `Document en blanc ${count}`, '');
  };

  const handleExportProject = (format: 'json' | 'md') => {
    const safeSlug =
      project.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'projecte';
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(project, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeSlug}.projectai.json`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    const lines = [
      `# ${project.title}`,
      project.summary ? `\n${project.summary}\n` : '',
      '## Tasques',
      ...project.tasks.map((t) => `- [${t.done ? 'x' : ' '}] ${t.title}`),
      '',
      '## Documents',
      ...project.docs.flatMap((d) => [`### ${d.title}`, d.content || '(en blanc)', '']),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const insertMarkdownSnippet = (snippet: string) => {
    if (!activeDoc) return;
    const ta = editorTextareaRef.current;
    if (!ta) {
      onUpdateDocFull(project.id, activeDoc.id, {
        content: activeDoc.content ? `${activeDoc.content}\n${snippet}` : snippet,
      });
      return;
    }
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = activeDoc.content.slice(0, start);
    const after = activeDoc.content.slice(end);
    const nextContent = `${before}${snippet}${after}`;
    onUpdateDocFull(project.id, activeDoc.id, { content: nextContent });
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const triggerNaturalAction = (actionType: NaturalActionType) => {
    const result = runGelatinNaturalAction({
      actionType,
      focusHint: aiFocusHint.trim(),
      workspaceProjectCount: 1,
      activeProject: projectToSnapshot(project),
    });
    if (result.errorPreviewCode && onTriggerErrorPreview) {
      setAiFocusHint('');
      onTriggerErrorPreview(result.errorPreviewCode);
      return;
    }
    const summaries = result.actions.length > 0 ? onExecuteAiActions(result.actions) : [];
    setAiResult({
      reply: result.reply,
      summaries,
    });
    setAiFocusHint('');
  };

  const activeWordCount = activeDoc
    ? activeDoc.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <section
      aria-label={`Estudi visual de ${project.title}`}
      data-testid="project-studio"
      className="space-y-5 min-w-0 w-full"
    >
      {/* Top Spacious Studio Header */}
      <div className="gelatin-surface rounded-[32px] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToGrid}
              data-testid="studio-back-btn"
              className="gelatin-squish px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/15 border border-white/70 dark:border-white/20 text-xs font-semibold text-slate-950 dark:text-white flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tots els projectes</span>
            </button>
            <span className="text-xs font-mono-tabular text-slate-700 dark:text-slate-300 truncate">
              {project.versions[0]?.tag ?? 'v1.0'} · {project.files.length} fitxers ·{' '}
              {project.docs.length} docs · {progress.percent}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Estil visual del projecte"
              className="flex items-center gap-0.5 p-1 rounded-xl bg-white/45 dark:bg-slate-950/45 border border-white/60 dark:border-white/15"
            >
              <button
                type="button"
                onClick={() => setVisualLayoutMode('galaxy')}
                aria-pressed={visualLayoutMode === 'galaxy'}
                data-testid="studio-mode-galaxy"
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer flex items-center gap-1 whitespace-nowrap transition-colors ${
                  visualLayoutMode === 'galaxy'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <Orbit className="w-3 h-3" aria-hidden="true" />
                <span>Galàxia</span>
              </button>
              <button
                type="button"
                onClick={() => setVisualLayoutMode('clean')}
                aria-pressed={visualLayoutMode === 'clean'}
                data-testid="studio-mode-clean"
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  visualLayoutMode === 'clean'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <span>Espai net</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Estat del projecte"
              className="flex items-center gap-0.5 p-1 rounded-xl bg-white/45 dark:bg-slate-950/45 border border-white/60 dark:border-white/15"
            >
              {(
                [
                  { id: 'active', label: 'Actiu' },
                  { id: 'paused', label: 'En pausa' },
                  { id: 'completed', label: 'Completat' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onUpdateProject({ ...project, status: st.id })}
                  aria-pressed={project.status === st.id}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    project.status === st.id
                      ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Prioritat del projecte"
              className="flex items-center gap-0.5 p-1 rounded-xl bg-white/45 dark:bg-slate-950/45 border border-white/60 dark:border-white/15"
            >
              {(
                [
                  { id: 'high', label: 'Alta' },
                  { id: 'medium', label: 'Mitjana' },
                  { id: 'low', label: 'Baixa' },
                ] as const
              ).map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => onUpdateProject({ ...project, priority: pr.id })}
                  aria-pressed={project.priority === pr.id}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    project.priority === pr.id
                      ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {pr.label}
                </button>
              ))}
            </div>

            <label htmlFor="studio-folder" className="sr-only">
              Carpeta del projecte
            </label>
            <select
              id="studio-folder"
              value={project.folderId ?? ''}
              onChange={(e) =>
                onUpdateProject({ ...project, folderId: e.target.value || null })
              }
              className="px-2.5 py-1.5 rounded-xl bg-white/60 dark:bg-slate-950/50 border border-white/65 dark:border-white/15 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="">Sense carpeta</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            {/* Gelatin Focus Timer + Export */}
            <div
              data-testid="studio-focus-timer"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/55 dark:bg-slate-950/45 border border-white/65 dark:border-white/15"
            >
              <Timer className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200" aria-hidden="true" />
              <span className="font-mono-tabular text-[11px] font-bold text-slate-950 dark:text-white">
                {String(Math.floor(focusSeconds / 60)).padStart(2, '0')}:
                {String(focusSeconds % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setFocusRunning((r) => !r)}
                aria-label={focusRunning ? 'Pausar temporitzador' : 'Iniciar temporitzador'}
                className="p-0.5 text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {focusRunning ? (
                  <Pause className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Play className="w-3 h-3" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSeconds(25 * 60);
                }}
                aria-label="Reiniciar temporitzador"
                className="p-0.5 text-slate-600 dark:text-slate-400 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              data-testid="studio-export-md-btn"
              onClick={() => handleExportProject('md')}
              className="px-2.5 py-1.5 rounded-xl bg-white/60 dark:bg-white/15 border border-white/70 dark:border-white/20 text-[11px] font-semibold text-slate-900 dark:text-white flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" aria-hidden="true" />
              <span>MD</span>
            </button>

            <button
              type="button"
              data-testid="studio-export-json-btn"
              onClick={() => handleExportProject('json')}
              className="px-2.5 py-1.5 rounded-xl bg-white/60 dark:bg-white/15 border border-white/70 dark:border-white/20 text-[11px] font-semibold text-slate-900 dark:text-white flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" aria-hidden="true" />
              <span>JSON</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onDeleteProject(project.id);
                onBackToGrid();
              }}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        </div>

        {/* Inline Editable Title & Objective */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-end">
          <div className="space-y-1.5">
            <label htmlFor="studio-project-title" className="sr-only">
              Títol del projecte
            </label>
            <input
              id="studio-project-title"
              type="text"
              value={project.title}
              onChange={(e) => onUpdateProject({ ...project, title: e.target.value })}
              className="w-full bg-transparent font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white focus:outline-none border-b border-transparent focus:border-slate-900/25 dark:focus:border-white/30 pb-0.5"
            />
            <label htmlFor="studio-project-summary" className="sr-only">
              Descripció del projecte
            </label>
            <input
              id="studio-project-summary"
              type="text"
              value={project.summary}
              onChange={(e) => onUpdateProject({ ...project, summary: e.target.value })}
              placeholder="Descriu l’objectiu del projecte..."
              className="w-full bg-transparent text-xs sm:text-sm text-slate-800/85 dark:text-slate-200/85 focus:outline-none border-b border-transparent focus:border-slate-900/20 dark:focus:border-white/25 pb-0.5"
            />
            {secretWhisper && (
              <p className="text-[11px] font-semibold text-slate-800/75 dark:text-slate-200/75 pt-0.5">
                {secretWhisper}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold font-mono-tabular text-slate-800 dark:text-slate-200">
              <button
                type="button"
                onClick={() => {
                  const next = progressTaps + 1;
                  setProgressTaps(next);
                  if (next >= 5 && onTriggerErrorPreview) {
                    setProgressTaps(0);
                    onTriggerErrorPreview(451);
                  }
                }}
                className="text-left cursor-pointer"
              >
                Progrés ({progress.done}/{progress.total})
              </button>
              <span>{progress.percent}%</span>
            </div>
            <div className="h-3.5 w-full rounded-full bg-white/45 dark:bg-slate-950/45 border border-white/60 dark:border-white/15 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(progress.percent, progress.total > 0 && progress.done > 0 ? 8 : 0)}%`,
                  background: `linear-gradient(90deg, ${project.tintHex}cc, ${project.tintHex})`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Instant Natural-Language Engine & 1-Click Buttons (ZERO external API) */}
        <div className="pt-4 border-t border-white/40 dark:border-white/12 space-y-3">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-950 dark:text-white flex items-center gap-1.5 mr-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Accions de La Gelatina:</span>
              </span>

              {(
                [
                  {
                    id: 'generate_tasks',
                    label: '3 fites en blanc',
                    Icon: ListPlus,
                  },
                  {
                    id: 'write_doc',
                    label: 'Document en blanc',
                    Icon: PenLine,
                  },
                  {
                    id: 'organize_board',
                    label: 'Organitzar tauler',
                    Icon: Wand2,
                  },
                  {
                    id: 'summarize_version',
                    label: 'Desar versió amb resum',
                    Icon: BookmarkCheck,
                  },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`ai-btn-${id}`}
                  onClick={() => triggerNaturalAction(id)}
                  className="gelatin-squish px-3.5 py-2 rounded-xl bg-white/75 dark:bg-white/15 hover:bg-white dark:hover:bg-white/25 border border-white/85 dark:border-white/20 text-xs font-bold text-slate-950 dark:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerNaturalAction('natural_command');
              }}
              className="flex items-center gap-2 xl:w-[390px]"
            >
              <label htmlFor="studio-ai-focus" className="sr-only">
                Ordre en llenguatge natural
              </label>
              <input
                id="studio-ai-focus"
                type="text"
                data-testid="studio-natural-input"
                value={aiFocusHint}
                onChange={(e) => setAiFocusHint(e.target.value)}
                placeholder="Llenguatge natural (ex: tasques: logo, vídeo i desa versió)..."
                className="flex-1 px-3 py-2 rounded-xl bg-white/65 dark:bg-slate-950/45 border border-white/75 dark:border-white/15 text-xs text-slate-950 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/35"
              />
              <button
                type="submit"
                data-testid="studio-natural-submit"
                className="gelatin-squish px-3.5 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Executar
              </button>
            </form>
          </div>

          {aiResult && (
            <div className="p-3 rounded-xl bg-white/65 dark:bg-slate-950/45 border border-white/75 dark:border-white/15 text-xs text-slate-900 dark:text-white space-y-1">
              <p className="font-medium">{aiResult.reply}</p>
              {aiResult.summaries.length > 0 && (
                <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  Aplicat: {aiResult.summaries.join(' · ')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Cosmic Galaxy View (when enabled) */}
      {visualLayoutMode === 'galaxy' && (
        <ProjectGalaxy
          project={project}
          onSelectTaskAdvance={(taskId, nextCol) =>
            onMoveTaskToColumn(project.id, taskId, nextCol)
          }
          onSelectDoc={(docId) => onSelectDocId(docId)}
        />
      )}

      {/* SECTION 1: Spacious Visual Drag-and-Drop Task Board */}
      <div className="gelatin-surface rounded-[32px] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
              <ListChecks className="w-4 h-4" aria-hidden="true" />
              <span>Tauler visual arrossegable</span>
            </h2>
            <p className="text-xs text-slate-800/75 dark:text-slate-200/75">
              Arrossega qualsevol targeta entre columnes (o fes clic a la fletxa) per avançar.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskTitle.trim()) return;
              onAddTask(project.id, newTaskTitle, newTaskColumn);
              setNewTaskTitle('');
            }}
            className="flex items-center gap-2 flex-wrap sm:flex-nowrap"
          >
            <label htmlFor="studio-new-task" className="sr-only">
              Nova tasca
            </label>
            <input
              id="studio-new-task"
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Nova tasca o fita..."
              className="px-3.5 py-2 rounded-xl bg-white/65 dark:bg-slate-950/50 border border-white/65 dark:border-white/15 text-xs text-slate-950 dark:text-white placeholder:text-slate-500 min-w-[210px]"
            />
            <label htmlFor="studio-new-task-col" className="sr-only">
              Columna inicial
            </label>
            <select
              id="studio-new-task-col"
              value={newTaskColumn}
              onChange={(e) => setNewTaskColumn(e.target.value as TaskColumn)}
              className="px-2.5 py-2 rounded-xl bg-white/65 dark:bg-slate-950/50 border border-white/65 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="todo">Per fer</option>
              <option value="doing">En curs</option>
              <option value="done">Fet</option>
            </select>
            <button
              type="submit"
              data-testid="studio-add-task-btn"
              className="gelatin-squish px-4 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Afegir</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = project.tasks.filter((t) => getTaskColumn(t) === col.id);
            const isDropActive = dragOverCol === col.id;
            return (
              <div
                key={col.id}
                data-testid={`kanban-col-${col.id}`}
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes('application/x-projectai-task')) {
                    e.preventDefault();
                    setDragOverCol(col.id);
                  }
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => {
                  const taskId = e.dataTransfer.getData('application/x-projectai-task');
                  setDragOverCol(null);
                  setDraggingTaskId(null);
                  if (taskId) {
                    e.preventDefault();
                    onMoveTaskToColumn(project.id, taskId, col.id);
                  }
                }}
                className={`rounded-2xl p-4 space-y-3 min-h-[210px] transition-colors border ${
                  isDropActive
                    ? 'bg-white/65 dark:bg-white/20 border-slate-900/50 dark:border-white/60'
                    : 'bg-white/35 dark:bg-slate-950/35 border-white/55 dark:border-white/12'
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-950 dark:text-white">
                    {col.title}
                  </span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <p className="text-xs text-slate-700/80 dark:text-slate-300/80 px-2 py-8 text-center">
                    {col.hint}
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {colTasks.map((task) => {
                      const nextCol: TaskColumn =
                        col.id === 'todo' ? 'doing' : col.id === 'doing' ? 'done' : 'todo';
                      return (
                        <li
                          key={task.id}
                          draggable
                          data-testid={`task-card-${task.id}`}
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-projectai-task', task.id);
                            e.dataTransfer.effectAllowed = 'move';
                            setDraggingTaskId(task.id);
                          }}
                          onDragEnd={() => {
                            setDraggingTaskId(null);
                            setDragOverCol(null);
                          }}
                          onDragOver={(e) => {
                            if (e.dataTransfer.types.includes('application/x-projectai-task')) {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverCol(col.id);
                            }
                          }}
                          onDrop={(e) => {
                            const sourceTaskId = e.dataTransfer.getData(
                              'application/x-projectai-task'
                            );
                            if (sourceTaskId) {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverCol(null);
                              setDraggingTaskId(null);
                              onMoveTaskToColumn(project.id, sourceTaskId, col.id, task.id);
                            }
                          }}
                          className={`gelatin-squish rounded-xl bg-white/70 dark:bg-slate-900/70 border border-white/80 dark:border-white/15 p-3 flex items-start justify-between gap-2 cursor-grab active:cursor-grabbing ${
                            draggingTaskId === task.id ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <GripVertical
                              className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                            {editingTaskId === task.id ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  onRenameTask(project.id, task.id, editingTaskTitle);
                                  setEditingTaskId(null);
                                }}
                                className="flex-1 flex items-center gap-1"
                              >
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingTaskTitle}
                                  onChange={(e) => setEditingTaskTitle(e.target.value)}
                                  onBlur={() => {
                                    onRenameTask(project.id, task.id, editingTaskTitle);
                                    setEditingTaskId(null);
                                  }}
                                  className="w-full px-1.5 py-0.5 rounded bg-white dark:bg-slate-950 border border-slate-900/30 text-xs text-slate-950 dark:text-white focus:outline-none"
                                />
                              </form>
                            ) : (
                              <span
                                onDoubleClick={() => {
                                  setEditingTaskId(task.id);
                                  setEditingTaskTitle(task.title);
                                }}
                                title="Fes doble clic o prem el llapis per editar"
                                className={`text-xs leading-snug break-words ${
                                  col.id === 'done'
                                    ? 'line-through text-slate-500 dark:text-slate-400'
                                    : 'font-medium text-slate-950 dark:text-white'
                                }`}
                              >
                                {task.title}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTaskId(task.id);
                                setEditingTaskTitle(task.title);
                              }}
                              aria-label={`Editar tasca ${task.title}`}
                              className="p-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white cursor-pointer"
                            >
                              <PenLine className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveTaskToColumn(project.id, task.id, nextCol)}
                              aria-label={`Moure "${task.title}" a ${
                                nextCol === 'doing'
                                  ? 'En curs'
                                  : nextCol === 'done'
                                    ? 'Fet'
                                    : 'Per fer'
                              }`}
                              title={
                                nextCol === 'doing'
                                  ? 'Passar a En curs'
                                  : nextCol === 'done'
                                    ? 'Marcar com a Fet'
                                    : 'Tornar a Per fer'
                              }
                              className="p-1 rounded-lg bg-white/75 dark:bg-white/10 text-slate-800 dark:text-slate-200 hover:bg-white cursor-pointer"
                            >
                              {col.id === 'done' ? (
                                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTask(project.id, task.id)}
                              aria-label={`Eliminar tasca ${task.title}`}
                              className="p-1 rounded-lg text-slate-500 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Spacious Visible Files Wall + Live Document Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
        {/* LEFT: Visible Files Wall */}
        <div
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('Files')) {
              e.preventDefault();
              setIsFileDropZoneActive(true);
            }
          }}
          onDragLeave={() => setIsFileDropZoneActive(false)}
          onDrop={(e) => {
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              e.preventDefault();
              setIsFileDropZoneActive(false);
              ingestFiles(e.dataTransfer.files);
            }
          }}
          className={`gelatin-surface rounded-[32px] p-6 sm:p-7 flex flex-col gap-4 transition-all ${
            isFileDropZoneActive ? 'ring-2 ring-slate-950 dark:ring-white' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                <FileCode2 className="w-4 h-4" aria-hidden="true" />
                <span>Fitxers visibles ({project.files.length})</span>
              </h2>
              <p className="text-xs text-slate-800/75 dark:text-slate-200/75">
                Deixa caure arxius aquí o reordena les targetes arrossegant.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              data-testid="studio-file-input"
              onChange={(e) => {
                if (e.target.files) ingestFiles(e.target.files);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              data-testid="studio-upload-btn"
              className="gelatin-squish px-3.5 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pujar fitxers</span>
            </button>
          </div>

          {fileFeedback && (
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              {fileFeedback}
            </p>
          )}

          {project.files.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-h-[280px] rounded-2xl border border-dashed border-slate-500/40 dark:border-white/25 bg-white/30 dark:bg-slate-950/30 p-8 flex flex-col items-center justify-center gap-2 text-center cursor-pointer hover:bg-white/45 transition-colors"
            >
              <Upload className="w-6 h-6 text-slate-700 dark:text-slate-200" aria-hidden="true" />
              <span className="text-xs font-bold text-slate-950 dark:text-white">
                Deixa caure imatges, codi, Markdown o PDFs aquí
              </span>
              <span className="text-[11px] text-slate-700 dark:text-slate-300 max-w-xs">
                Aquí es veu tot directament, sense obrir cap calaix ocult.
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[460px] overflow-y-auto pr-1">
              {project.files.map((file) => {
                const isImage =
                  file.mimeType.startsWith('image/') && Boolean(file.dataUrl);
                return (
                  <article
                    key={file.id}
                    draggable
                    data-testid={`visible-file-${file.name}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-projectai-file', file.id);
                      e.dataTransfer.effectAllowed = 'move';
                      setDraggingFileId(file.id);
                    }}
                    onDragEnd={() => setDraggingFileId(null)}
                    onDragOver={(e) => {
                      if (e.dataTransfer.types.includes('application/x-projectai-file')) {
                        e.preventDefault();
                      }
                    }}
                    onDrop={(e) => {
                      const srcFileId = e.dataTransfer.getData('application/x-projectai-file');
                      setDraggingFileId(null);
                      if (srcFileId && srcFileId !== file.id) {
                        e.preventDefault();
                        onReorderFiles(project.id, srcFileId, file.id);
                      }
                    }}
                    className={`rounded-2xl bg-white/65 dark:bg-slate-900/65 border border-white/75 dark:border-white/15 overflow-hidden flex flex-col cursor-grab active:cursor-grabbing ${
                      draggingFileId === file.id ? 'opacity-50' : ''
                    }`}
                  >
                    {isImage ? (
                      <div className="h-36 bg-white/40 dark:bg-slate-950/50 overflow-hidden">
                        <img
                          src={file.dataUrl}
                          alt={file.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : file.textPreview ? (
                      <pre className="h-36 p-3 text-[10px] leading-relaxed font-mono-tabular bg-white/50 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 overflow-hidden whitespace-pre-wrap border-b border-white/50 dark:border-white/10">
                        {file.textPreview}
                      </pre>
                    ) : (
                      <div className="h-28 flex flex-col items-center justify-center bg-white/40 dark:bg-slate-950/40 border-b border-white/50 dark:border-white/10">
                        <FileText className="w-6 h-6 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                        <span className="text-[10px] font-mono-tabular text-slate-600 dark:text-slate-400 mt-1">
                          {file.mimeType}
                        </span>
                      </div>
                    )}

                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-950 dark:text-white truncate">
                          {file.name}
                        </p>
                        <p className="text-[10px] font-mono-tabular text-slate-600 dark:text-slate-400">
                          {formatBytes(file.sizeBytes)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {file.dataUrl && (
                          <a
                            href={file.dataUrl}
                            download={file.name}
                            aria-label={`Descarregar ${file.name}`}
                            className="p-1.5 rounded-lg bg-white/75 dark:bg-white/10 text-slate-800 dark:text-white"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveFile(project.id, file.id)}
                          aria-label={`Eliminar fitxer ${file.name}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Live Document & Notes Editor */}
        <div className="gelatin-surface rounded-[32px] p-6 sm:p-7 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                <PenLine className="w-4 h-4" aria-hidden="true" />
                <span>Editor de documents</span>
              </h2>
              <p className="text-xs text-slate-800/75 dark:text-slate-200/75">
                Escriu especificacions o idees en directe sense perdre res.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateDocQuick}
              data-testid="studio-new-doc-btn"
              className="gelatin-squish px-3.5 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Nou document</span>
            </button>
          </div>

          {project.docs.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {project.docs.map((doc) => {
                const isSel = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onSelectDocId(doc.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      isSel
                        ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white border-white shadow-xs'
                        : 'bg-white/40 dark:bg-white/10 text-slate-800 dark:text-slate-200 border-white/45 dark:border-white/15'
                    }`}
                  >
                    {doc.title}
                  </button>
                );
              })}
            </div>
          )}

          {!activeDoc ? (
            <div className="flex-1 min-h-[280px] rounded-2xl border border-dashed border-slate-500/40 dark:border-white/25 bg-white/30 dark:bg-slate-950/30 p-8 flex flex-col items-center justify-center gap-3 text-center">
              <FileText className="w-6 h-6 text-slate-700 dark:text-slate-200" aria-hidden="true" />
              <p className="text-xs font-bold text-slate-950 dark:text-white">
                Cap document obert (encara)
              </p>
              <button
                type="button"
                onClick={handleCreateDocQuick}
                className="gelatin-squish px-4 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer"
              >
                Crear primer document
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-3 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-white/75 dark:border-white/15 p-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/50 dark:border-white/10">
                <label htmlFor="editor-doc-title" className="sr-only">
                  Títol del document
                </label>
                <input
                  id="editor-doc-title"
                  type="text"
                  value={activeDoc.title}
                  onChange={(e) =>
                    onUpdateDocFull(project.id, activeDoc.id, { title: e.target.value })
                  }
                  className="flex-1 bg-transparent font-display text-sm font-bold text-slate-950 dark:text-white focus:outline-none"
                />

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditorMode(editorMode === 'edit' ? 'preview' : 'edit')}
                    className="px-2.5 py-1 rounded-lg bg-white/75 dark:bg-white/10 text-[11px] font-semibold text-slate-900 dark:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {editorMode === 'edit' ? (
                      <>
                        <Eye className="w-3 h-3" aria-hidden="true" />
                        <span>Vista prèvia</span>
                      </>
                    ) : (
                      <>
                        <PenLine className="w-3 h-3" aria-hidden="true" />
                        <span>Editar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDoc(project.id, activeDoc.id)}
                    aria-label={`Eliminar document ${activeDoc.title}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {editorMode === 'edit' ? (
                <>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('\n## Secció\n')}
                      className="px-2.5 py-1 rounded-lg bg-white/65 dark:bg-white/10 text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Heading2 className="w-3 h-3" aria-hidden="true" />
                      <span>Títol</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('\n- Punt nou')}
                      className="px-2.5 py-1 rounded-lg bg-white/65 dark:bg-white/10 text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <ListChecks className="w-3 h-3" aria-hidden="true" />
                      <span>Llista</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('\n> Nota important')}
                      className="px-2.5 py-1 rounded-lg bg-white/65 dark:bg-white/10 text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Quote className="w-3 h-3" aria-hidden="true" />
                      <span>Cita</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('\n```\ncodi\n```\n')}
                      className="px-2.5 py-1 rounded-lg bg-white/65 dark:bg-white/10 text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Code2 className="w-3 h-3" aria-hidden="true" />
                      <span>Codi</span>
                    </button>
                  </div>

                  <label htmlFor="editor-doc-content" className="sr-only">
                    Contingut del document
                  </label>
                  <textarea
                    id="editor-doc-content"
                    ref={editorTextareaRef}
                    rows={10}
                    data-testid="studio-doc-textarea"
                    value={activeDoc.content}
                    onChange={(e) =>
                      onUpdateDocFull(project.id, activeDoc.id, { content: e.target.value })
                    }
                    placeholder="Comença a escriure aquí..."
                    className="flex-1 w-full p-3.5 rounded-xl bg-white/75 dark:bg-slate-950/60 border border-white/70 dark:border-white/10 text-xs leading-relaxed text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900/35 dark:focus:ring-white/35 resize-y"
                  />
                </>
              ) : (
                <div className="flex-1 min-h-[240px] p-3.5 rounded-xl bg-white/75 dark:bg-slate-950/60 border border-white/70 dark:border-white/10 space-y-2 text-xs text-slate-900 dark:text-slate-100 overflow-y-auto">
                  {activeDoc.content.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) {
                      return (
                        <h3 key={i} className="font-display text-base font-extrabold">
                          {line.slice(2)}
                        </h3>
                      );
                    }
                    if (line.startsWith('## ')) {
                      return (
                        <h4 key={i} className="font-display text-sm font-bold pt-1">
                          {line.slice(3)}
                        </h4>
                      );
                    }
                    if (line.startsWith('- ')) {
                      return (
                        <p key={i} className="pl-3 flex items-center gap-1.5">
                          <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{line.slice(2)}</span>
                        </p>
                      );
                    }
                    if (line.startsWith('> ')) {
                      return (
                        <blockquote
                          key={i}
                          className="pl-3 italic text-slate-700 dark:text-slate-300"
                        >
                          {line.slice(2)}
                        </blockquote>
                      );
                    }
                    return (
                      <p key={i} className="leading-relaxed">
                        {line || '\u00A0'}
                      </p>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-600 dark:text-slate-400">
                <span>
                  {activeWordCount} paraules · {activeDoc.content.length} caràcters
                </span>
                <span>Desat automàticament</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: Bottom Strip — Version Control & Links/Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Version Control */}
        <div className="gelatin-surface rounded-[32px] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-extrabold text-slate-950 dark:text-white flex items-center gap-1.5">
              <GitBranch className="w-4 h-4" aria-hidden="true" />
              <span>Control de versions ({project.versions.length})</span>
            </h2>
            <span className="font-mono-tabular text-[11px] text-slate-700 dark:text-slate-300">
              Propera: {suggestedTag}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!versionMessage.trim()) return;
              onCreateVersion(project.id, versionMessage, versionTag || suggestedTag);
              setVersionMessage('');
              setVersionTag('');
              setVersionFeedback('Versió desada.');
              setTimeout(() => setVersionFeedback(''), 2500);
            }}
            className="grid grid-cols-1 sm:grid-cols-[90px_1fr_auto] gap-2"
          >
            <label htmlFor="studio-ver-tag" className="sr-only">
              Etiqueta de versió
            </label>
            <input
              id="studio-ver-tag"
              type="text"
              value={versionTag}
              onChange={(e) => setVersionTag(e.target.value)}
              placeholder={suggestedTag}
              className="px-2.5 py-2 rounded-xl bg-white/70 dark:bg-slate-950/60 border border-white/65 dark:border-white/15 text-xs font-mono-tabular text-slate-900 dark:text-white"
            />
            <label htmlFor="studio-ver-msg" className="sr-only">
              Missatge de versió
            </label>
            <input
              id="studio-ver-msg"
              type="text"
              value={versionMessage}
              onChange={(e) => setVersionMessage(e.target.value)}
              placeholder="Descriu els canvis..."
              className="px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-950/60 border border-white/65 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="gelatin-squish px-3.5 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Desar versió
            </button>
          </form>

          {versionFeedback && (
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              {versionFeedback}
            </p>
          )}

          <ul className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {project.versions.map((ver, idx) => (
              <li
                key={ver.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/55 dark:bg-slate-900/55 border border-white/65 dark:border-white/12 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono-tabular font-bold text-slate-950 dark:text-white mr-2">
                    {ver.tag}
                  </span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {ver.message}
                  </span>
                </div>
                {idx === 0 ? (
                  <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 shrink-0">
                    Actual
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onRestoreVersion(project.id, ver.id);
                      setVersionFeedback(`Restaurada ${ver.tag}.`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-white/15 text-[11px] font-semibold text-slate-900 dark:text-white flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Restaurar</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Links & Progress Log */}
        <div className="gelatin-surface rounded-[32px] p-6 space-y-3">
          <h2 className="font-display text-sm font-extrabold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Link2 className="w-4 h-4" aria-hidden="true" />
            <span>Enllaços i registre ({project.links.length})</span>
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const ok = onAddLink(project.id, linkLabel, linkUrl);
              if (!ok) {
                setLinkError(
                  'Error 400 · Petició deformada: introdueix un nom i una URL vàlida (https://...).'
                );
                return;
              }
              setLinkError('');
              setLinkLabel('');
              setLinkUrl('');
            }}
            className="grid grid-cols-1 sm:grid-cols-[130px_1fr_auto] gap-2"
          >
            <label htmlFor="studio-lnk-label" className="sr-only">
              Nom de l’enllaç
            </label>
            <input
              id="studio-lnk-label"
              type="text"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              placeholder="Figma / Repo"
              className="px-2.5 py-2 rounded-xl bg-white/70 dark:bg-slate-950/60 border border-white/65 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <label htmlFor="studio-lnk-url" className="sr-only">
              URL
            </label>
            <input
              id="studio-lnk-url"
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-950/60 border border-white/65 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="gelatin-squish px-3.5 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Afegir
            </button>
          </form>
          {linkError && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-rose-700 dark:text-rose-300">
              <span>{linkError}</span>
              {onTriggerErrorPreview && (
                <button
                  type="button"
                  onClick={() => onTriggerErrorPreview(400)}
                  className="underline font-bold cursor-pointer"
                >
                  Veure error 400 sencer
                </button>
              )}
            </div>
          )}

          {project.links.length > 0 && (
            <ul className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
              {project.links.map((lnk) => (
                <li
                  key={lnk.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/55 dark:bg-slate-900/55 border border-white/65 dark:border-white/12 text-xs"
                >
                  <a
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 font-semibold text-slate-950 dark:text-white hover:underline truncate"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{lnk.label}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onRemoveLink(project.id, lnk.id)}
                    aria-label={`Eliminar enllaç ${lnk.label}`}
                    className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newLogText.trim()) return;
              onAddLog(project.id, newLogText);
              setNewLogText('');
            }}
            className="flex gap-2 pt-1 border-t border-white/35 dark:border-white/10"
          >
            <label htmlFor="studio-log-input" className="sr-only">
              Nota de seguiment
            </label>
            <input
              id="studio-log-input"
              type="text"
              value={newLogText}
              onChange={(e) => setNewLogText(e.target.value)}
              placeholder="Anota un avenç al registre..."
              className="flex-1 px-3 py-2 rounded-xl bg-white/65 dark:bg-slate-950/60 border border-white/65 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-white/75 dark:bg-white/15 border border-white/70 dark:border-white/20 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
            >
              Registrar
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
