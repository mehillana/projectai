// Fons d'imatge: s'importen perquè Vite els inclogui a la compilació
import alabasterImg from '../assets/images/wallpaper_alabaster_silk_1796822853826.jpg';
import cosmicPearlImg from '../assets/images/wallpaper_cosmic_pearl_1796822856420.jpg';
import quartzImg from '../assets/images/wallpaper_quartz_studio_1796822854373.jpg';
import obsidianImg from '../assets/images/wallpaper_obsidian_mercury_1796822858804.jpg';
import nocturnalImg from '../assets/images/backdrop_nocturnal_ribbons_1796754355202.jpg';
export type ProjectStatus = 'active' | 'paused' | 'completed';
export type ProjectPriority = 'high' | 'medium' | 'low';

export interface Folder {
  id: string;
  name: string;
  tintHex: string;
  createdAt: string;
}

export type TaskColumn = 'todo' | 'doing' | 'done';

export interface ProjectTask {
  id: string;
  title: string;
  done: boolean;
  column?: TaskColumn;
}

export interface ProgressLogEntry {
  id: string;
  text: string;
  timestamp: string;
}

export interface ProjectFile {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  dataUrl?: string;
  textPreview?: string;
  addedAt: string;
}

export interface ProjectDoc {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface ProjectLink {
  id: string;
  label: string;
  url: string;
}

export interface ProjectSnapshotData {
  title: string;
  summary: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  tasks: ProjectTask[];
  files: ProjectFile[];
  docs: ProjectDoc[];
  links: ProjectLink[];
}

export interface ProjectVersion {
  id: string;
  tag: string;
  message: string;
  createdAt: string;
  snapshot: ProjectSnapshotData;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  folderId: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  dueDate: string; // YYYY-MM-DD
  tintHex: string;
  tasks: ProjectTask[];
  logs: ProgressLogEntry[];
  files: ProjectFile[];
  docs: ProjectDoc[];
  links: ProjectLink[];
  versions: ProjectVersion[];
  mergedFromTitles?: string[];
  updatedAt: string;
}

export interface ProjectaiState {
  folders: Folder[];
  projects: Project[];
  backdropId: string;
  gelatinClarity: 'crystal' | 'jelly' | 'ultra' | 'silk';
  hasEnteredWorkspace: boolean;
}

export interface BackdropTheme {
  id: string;
  name: string;
  imageUrl: string;
  isDark: boolean;
  accentHex: string;
}


export const PROJECTAI_BACKDROPS: BackdropTheme[] = [
  {
    id: 'blank',
    name: 'Blanc Pur',
    imageUrl: '',
    isDark: false,
    accentHex: '#64748b',
  },
  {
    id: 'alabaster',
    name: 'Ondulacions Alabastre',
    imageUrl: alabasterImg,
    isDark: false,
    accentHex: '#475569',
  },
  {
    id: 'cosmic_pearl',
    name: 'Galàxia Perla',
    imageUrl: cosmicPearlImg,
    isDark: false,
    accentHex: '#475569',
  },
  {
    id: 'quartz',
    name: 'Cristalls de Quars',
    imageUrl: quartzImg,
    isDark: false,
    accentHex: '#64748b',
  },
  {
    id: 'obsidian',
    name: 'Mercuri Fosc',
    imageUrl: obsidianImg,
    isDark: true,
    accentHex: '#e2e8f0',
  },
  {
    id: 'nocturnal',
    name: 'Atri Nocturn',
    imageUrl: nocturnalImg,
    isDark: true,
    accentHex: '#f59e0b',
  },
];

export const FOLDER_TINTS = [
  { label: 'Cristall', hex: '#e2e8f0' },
  { label: 'Menta', hex: '#10b981' },
  { label: 'Ambre', hex: '#f59e0b' },
  { label: 'Corall', hex: '#f43f5e' },
  { label: 'Grafit', hex: '#334155' },
];

export const STORAGE_KEY = 'projectai_workspace_v2';

export function createEmptyState(): ProjectaiState {
  return {
    folders: [],
    projects: [],
    backdropId: 'blank',
    gelatinClarity: 'jelly',
    hasEnteredWorkspace: false,
  };
}

export function loadProjectaiState(): ProjectaiState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<ProjectaiState>;
    if (!Array.isArray(parsed.folders) || !Array.isArray(parsed.projects)) {
      return createEmptyState();
    }
    return {
      folders: parsed.folders,
      projects: parsed.projects.map(normalizeProject),
      backdropId: parsed.backdropId ?? 'blank',
      gelatinClarity: parsed.gelatinClarity ?? 'jelly',
      hasEnteredWorkspace: Boolean(parsed.hasEnteredWorkspace),
    };
  } catch {
    return createEmptyState();
  }
}

function normalizeProject(p: Project): Project {
  return {
    ...p,
    tasks: Array.isArray(p.tasks) ? p.tasks : [],
    logs: Array.isArray(p.logs) ? p.logs : [],
    files: Array.isArray(p.files) ? p.files : [],
    docs: Array.isArray(p.docs) ? p.docs : [],
    links: Array.isArray(p.links) ? p.links : [],
    versions: Array.isArray(p.versions) ? p.versions : [],
  };
}

export function saveProjectaiState(state: ProjectaiState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function computeProjectProgress(project: Project): {
  done: number;
  total: number;
  percent: number;
} {
  const total = project.tasks.length;
  if (total === 0) {
    return {
      done: 0,
      total: 0,
      percent: project.status === 'completed' ? 100 : 0,
    };
  }
  const done = project.tasks.filter((t) => t.done).length;
  return {
    done,
    total,
    percent: Math.round((done / total) * 100),
  };
}

export function createFolder(
  folders: Folder[],
  name: string,
  tintHex: string
): { folders: Folder[]; created: Folder } | null {
  const clean = name.trim();
  if (!clean) return null;
  const created: Folder = {
    id: `fld-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: clean,
    tintHex,
    createdAt: new Date().toISOString(),
  };
  return { folders: [...folders, created], created };
}

export function deleteFolder(state: ProjectaiState, folderId: string): ProjectaiState {
  return {
    ...state,
    folders: state.folders.filter((f) => f.id !== folderId),
    projects: state.projects.map((p) =>
      p.folderId === folderId ? { ...p, folderId: null } : p
    ),
  };
}

function buildSnapshot(p: {
  title: string;
  summary: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  tasks: ProjectTask[];
  files: ProjectFile[];
  docs: ProjectDoc[];
  links: ProjectLink[];
}): ProjectSnapshotData {
  return {
    title: p.title,
    summary: p.summary,
    status: p.status,
    priority: p.priority,
    tasks: p.tasks.map((t) => ({ ...t })),
    files: p.files.map((f) => ({ ...f })),
    docs: p.docs.map((d) => ({ ...d })),
    links: p.links.map((l) => ({ ...l })),
  };
}

export function createProject(
  projects: Project[],
  input: {
    title: string;
    summary: string;
    folderId: string | null;
    priority: ProjectPriority;
    dueDate: string;
    tintHex: string;
    initialTasks: string[];
  }
): { projects: Project[]; created: Project } | null {
  const title = input.title.trim();
  if (!title) return null;
  const now = new Date().toISOString();
  const tasks: ProjectTask[] = input.initialTasks
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t, idx) => ({
      id: `tsk-${Date.now().toString(36)}-${idx}`,
      title: t,
      done: false,
    }));

  const summary = input.summary.trim();

  const initialVersion: ProjectVersion = {
    id: `ver-${Date.now().toString(36)}`,
    tag: 'v1.0',
    message: 'Versió inicial en blanc',
    createdAt: now,
    snapshot: buildSnapshot({
      title,
      summary,
      status: 'active',
      priority: input.priority,
      tasks,
      files: [],
      docs: [],
      links: [],
    }),
  };

  const created: Project = {
    id: `prj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    summary,
    folderId: input.folderId,
    status: 'active',
    priority: input.priority,
    dueDate: input.dueDate || '2026-12-31',
    tintHex: input.tintHex,
    tasks,
    logs: [],
    files: [],
    docs: [],
    links: [],
    versions: [initialVersion],
    updatedAt: now,
  };

  return { projects: [created, ...projects], created };
}

export function getTaskColumn(task: ProjectTask): TaskColumn {
  if (task.column === 'todo' || task.column === 'doing' || task.column === 'done') {
    return task.column;
  }
  return task.done ? 'done' : 'todo';
}

export function toggleProjectTask(project: Project, taskId: string): Project {
  const updatedTasks = project.tasks.map((t) => {
    if (t.id !== taskId) return t;
    const nextDone = !t.done;
    return {
      ...t,
      done: nextDone,
      column: nextDone ? ('done' as const) : ('todo' as const),
    };
  });
  const allDone = updatedTasks.length > 0 && updatedTasks.every((t) => t.done);
  return {
    ...project,
    tasks: updatedTasks,
    status: allDone ? 'completed' : project.status === 'completed' ? 'active' : project.status,
    updatedAt: new Date().toISOString(),
  };
}

export function moveTaskToColumn(
  project: Project,
  taskId: string,
  targetColumn: TaskColumn,
  targetTaskId?: string
): Project {
  const moving = project.tasks.find((t) => t.id === taskId);
  if (!moving) return project;

  const updatedMoving: ProjectTask = {
    ...moving,
    column: targetColumn,
    done: targetColumn === 'done',
  };

  const remaining = project.tasks.filter((t) => t.id !== taskId);
  let nextTasks: ProjectTask[];

  if (targetTaskId && targetTaskId !== taskId) {
    const idx = remaining.findIndex((t) => t.id === targetTaskId);
    if (idx >= 0) {
      nextTasks = [
        ...remaining.slice(0, idx),
        updatedMoving,
        ...remaining.slice(idx),
      ];
    } else {
      nextTasks = [...remaining, updatedMoving];
    }
  } else {
    nextTasks = [...remaining, updatedMoving];
  }

  const allDone = nextTasks.length > 0 && nextTasks.every((t) => t.done);
  return {
    ...project,
    tasks: nextTasks,
    status: allDone ? 'completed' : project.status === 'completed' ? 'active' : project.status,
    updatedAt: new Date().toISOString(),
  };
}

export function addProjectTask(
  project: Project,
  title: string,
  column: TaskColumn = 'todo'
): Project | null {
  const clean = title.trim();
  if (!clean) return null;
  const nextTask: ProjectTask = {
    id: `tsk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    title: clean,
    done: column === 'done',
    column,
  };
  const nextTasks = [...project.tasks, nextTask];
  const allDone = nextTasks.length > 0 && nextTasks.every((t) => t.done);
  return {
    ...project,
    tasks: nextTasks,
    status: allDone ? 'completed' : project.status === 'completed' ? 'active' : project.status,
    updatedAt: new Date().toISOString(),
  };
}

export function updateProjectTaskTitle(
  project: Project,
  taskId: string,
  title: string
): Project {
  const clean = title.trim();
  if (!clean) return project;
  return {
    ...project,
    tasks: project.tasks.map((t) => (t.id === taskId ? { ...t, title: clean } : t)),
    updatedAt: new Date().toISOString(),
  };
}

export function addProgressLog(project: Project, text: string): Project | null {
  const clean = text.trim();
  if (!clean) return null;
  const entry: ProgressLogEntry = {
    id: `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    text: clean,
    timestamp: new Date().toISOString(),
  };
  return {
    ...project,
    logs: [entry, ...project.logs],
    updatedAt: entry.timestamp,
  };
}

export function addProjectFile(
  project: Project,
  file: Omit<ProjectFile, 'id' | 'addedAt'>
): Project | null {
  const cleanName = file.name.trim();
  if (!cleanName) return null;
  const now = new Date().toISOString();
  const nextFile: ProjectFile = {
    ...file,
    name: cleanName,
    id: `fil-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    addedAt: now,
  };
  return {
    ...project,
    files: [nextFile, ...project.files],
    updatedAt: now,
  };
}

export function removeProjectFile(project: Project, fileId: string): Project {
  return {
    ...project,
    files: project.files.filter((f) => f.id !== fileId),
    updatedAt: new Date().toISOString(),
  };
}

export function reorderProjectFiles(
  project: Project,
  sourceFileId: string,
  targetFileId: string
): Project {
  if (sourceFileId === targetFileId) return project;
  const srcIdx = project.files.findIndex((f) => f.id === sourceFileId);
  const tgtIdx = project.files.findIndex((f) => f.id === targetFileId);
  if (srcIdx < 0 || tgtIdx < 0) return project;
  const copy = [...project.files];
  const [moved] = copy.splice(srcIdx, 1);
  copy.splice(tgtIdx, 0, moved);
  return {
    ...project,
    files: copy,
    updatedAt: new Date().toISOString(),
  };
}

export function addProjectDoc(
  project: Project,
  title: string,
  content: string
): Project | null {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;
  const now = new Date().toISOString();
  const nextDoc: ProjectDoc = {
    id: `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    title: cleanTitle,
    content: content.trim(),
    updatedAt: now,
  };
  return {
    ...project,
    docs: [nextDoc, ...project.docs],
    updatedAt: now,
  };
}

export function updateProjectDoc(
  project: Project,
  docId: string,
  content: string
): Project {
  const now = new Date().toISOString();
  return {
    ...project,
    docs: project.docs.map((d) =>
      d.id === docId ? { ...d, content, updatedAt: now } : d
    ),
    updatedAt: now,
  };
}

export function updateProjectDocFull(
  project: Project,
  docId: string,
  patch: { title?: string; content?: string }
): Project {
  const now = new Date().toISOString();
  return {
    ...project,
    docs: project.docs.map((d) =>
      d.id === docId
        ? {
            ...d,
            title: patch.title !== undefined ? patch.title : d.title,
            content: patch.content !== undefined ? patch.content : d.content,
            updatedAt: now,
          }
        : d
    ),
    updatedAt: now,
  };
}

export function deleteProjectDoc(project: Project, docId: string): Project {
  return {
    ...project,
    docs: project.docs.filter((d) => d.id !== docId),
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeSafeHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function addProjectLink(
  project: Project,
  label: string,
  rawUrl: string
): Project | null {
  const safeUrl = sanitizeSafeHttpUrl(rawUrl);
  const cleanLabel = label.trim();
  if (!safeUrl || !cleanLabel) return null;
  const link: ProjectLink = {
    id: `lnk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    label: cleanLabel,
    url: safeUrl,
  };
  return {
    ...project,
    links: [link, ...project.links],
    updatedAt: new Date().toISOString(),
  };
}

export function formatNextVersionTag(versions: ProjectVersion[]): string {
  const minor = versions.length;
  return `v1.${minor}`;
}

export function createProjectVersion(
  project: Project,
  message: string,
  customTag?: string
): Project | null {
  const cleanMsg = message.trim();
  if (!cleanMsg) return null;
  const now = new Date().toISOString();
  const tag = customTag?.trim() || formatNextVersionTag(project.versions);
  const version: ProjectVersion = {
    id: `ver-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    tag,
    message: cleanMsg,
    createdAt: now,
    snapshot: buildSnapshot(project),
  };
  return {
    ...project,
    versions: [version, ...project.versions],
    updatedAt: now,
  };
}

export function restoreProjectVersion(
  project: Project,
  versionId: string
): Project | null {
  const target = project.versions.find((v) => v.id === versionId);
  if (!target) return null;
  const now = new Date().toISOString();
  const snap = target.snapshot;

  const restoreLog: ProgressLogEntry = {
    id: `log-rst-${Date.now().toString(36)}`,
    text: `Restaurada la versió ${target.tag} (${target.message}).`,
    timestamp: now,
  };

  return {
    ...project,
    title: snap.title,
    summary: snap.summary,
    status: snap.status,
    priority: snap.priority,
    tasks: snap.tasks.map((t) => ({ ...t })),
    files: snap.files.map((f) => ({ ...f })),
    docs: snap.docs.map((d) => ({ ...d })),
    links: snap.links.map((l) => ({ ...l })),
    logs: [restoreLog, ...project.logs],
    updatedAt: now,
  };
}

export interface MergeProjectsOptions {
  sourceIds: string[];
  newTitle: string;
  targetFolderId: string | null;
  removeOriginals: boolean;
}

/**
 * Merges two or more projects into a unified gelatinous project,
 * combining tasks, files, docs, links, logs, and creating a merge version snapshot.
 */
export function mergeProjects(
  projects: Project[],
  options: MergeProjectsOptions
): { projects: Project[]; merged: Project } | null {
  const selected = projects.filter((p) => options.sourceIds.includes(p.id));
  if (selected.length < 2) return null;

  const cleanTitle = options.newTitle.trim();
  if (!cleanTitle) return null;

  const now = new Date().toISOString();
  const primary = selected[0];

  const combinedTasks: ProjectTask[] = selected.flatMap((p) =>
    p.tasks.map((t, idx) => ({
      ...t,
      id: `m-${p.id.slice(-4)}-${idx}-${Date.now().toString(36)}`,
    }))
  );

  const combinedFiles: ProjectFile[] = selected.flatMap((p) =>
    p.files.map((f) => ({ ...f }))
  );

  const combinedDocs: ProjectDoc[] = selected.flatMap((p) =>
    p.docs.map((d) => ({ ...d }))
  );

  const combinedLinks: ProjectLink[] = selected.flatMap((p) =>
    p.links.map((l) => ({ ...l }))
  );

  const combinedLogs: ProgressLogEntry[] = [
    {
      id: `log-merge-${Date.now().toString(36)}`,
      text: `Fusió completada de: ${selected.map((s) => s.title).join(' + ')}.`,
      timestamp: now,
    },
    ...selected.flatMap((p) => p.logs),
  ].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const combinedSummary =
    selected
      .map((s) => s.summary)
      .filter(Boolean)
      .slice(0, 2)
      .join(' · ') || 'Projecte unificat.';

  const allCompleted =
    combinedTasks.length > 0 && combinedTasks.every((t) => t.done);

  const priorityRank: Record<ProjectPriority, number> = {
    high: 3,
    medium: 2,
    low: 1,
  };
  const highestPriority = selected.reduce<ProjectPriority>(
    (best, p) => (priorityRank[p.priority] > priorityRank[best] ? p.priority : best),
    'low'
  );

  const earliestDueDate =
    selected
      .map((p) => p.dueDate)
      .filter(Boolean)
      .sort()[0] ?? primary.dueDate;

  const status: ProjectStatus = allCompleted ? 'completed' : 'active';

  const mergeVersion: ProjectVersion = {
    id: `ver-merge-${Date.now().toString(36)}`,
    tag: 'v1.0',
    message: `Fusió inicial (${selected.map((s) => s.title).join(' + ')})`,
    createdAt: now,
    snapshot: buildSnapshot({
      title: cleanTitle,
      summary: combinedSummary,
      status,
      priority: highestPriority,
      tasks: combinedTasks,
      files: combinedFiles,
      docs: combinedDocs,
      links: combinedLinks,
    }),
  };

  const merged: Project = {
    id: `prj-m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    title: cleanTitle,
    summary: combinedSummary,
    folderId: options.targetFolderId,
    status,
    priority: highestPriority,
    dueDate: earliestDueDate,
    tintHex: primary.tintHex,
    tasks: combinedTasks,
    logs: combinedLogs,
    files: combinedFiles,
    docs: combinedDocs,
    links: combinedLinks,
    versions: [mergeVersion],
    mergedFromTitles: selected.map((s) => s.title),
    updatedAt: now,
  };

  const remaining = options.removeOriginals
    ? projects.filter((p) => !options.sourceIds.includes(p.id))
    : projects;

  return {
    projects: [merged, ...remaining],
    merged,
  };
}

export function filterProjects(
  projects: Project[],
  filters: {
    folderFilter: 'all' | 'unassigned' | string;
    statusFilter: 'all' | ProjectStatus;
    query: string;
  }
): Project[] {
  const q = filters.query.trim().toLowerCase();
  return projects.filter((p) => {
    if (filters.folderFilter === 'unassigned' && p.folderId !== null) return false;
    if (
      filters.folderFilter !== 'all' &&
      filters.folderFilter !== 'unassigned' &&
      p.folderId !== filters.folderFilter
    ) {
      return false;
    }
    if (filters.statusFilter !== 'all' && p.status !== filters.statusFilter) {
      return false;
    }
    if (q) {
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchSummary = p.summary.toLowerCase().includes(q);
      const matchTask = p.tasks.some((t) => t.title.toLowerCase().includes(q));
      const matchFile = p.files.some((f) => f.name.toLowerCase().includes(q));
      const matchDoc = p.docs.some((d) => d.title.toLowerCase().includes(q));
      if (!matchTitle && !matchSummary && !matchTask && !matchFile && !matchDoc) return false;
    }
    return true;
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface GelatinAiAction {
  type:
    | 'create_project'
    | 'update_meta'
    | 'add_tasks'
    | 'set_task_column'
    | 'remove_task'
    | 'upsert_doc'
    | 'add_link'
    | 'add_log'
    | 'create_version';
  title?: string;
  summary?: string;
  folderName?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  dueDate?: string;
  tasks?: string[];
  column?: TaskColumn;
  taskTitleMatch?: string;
  content?: string;
  label?: string;
  url?: string;
  text?: string;
  message?: string;
  tag?: string;
}

export function applyAiActionsToState(
  state: ProjectaiState,
  activeProjectId: string | null,
  actions: GelatinAiAction[]
): {
  nextState: ProjectaiState;
  activeProjectId: string | null;
  activeDocId: string | null;
  summaryLines: string[];
} {
  let nextFolders = [...state.folders];
  let nextProjects = [...state.projects];
  let currentProjectId = activeProjectId;
  let touchedDocId: string | null = null;
  const summaryLines: string[] = [];

  const updateActive = (fn: (p: Project) => Project | null): boolean => {
    if (!currentProjectId) return false;
    const idx = nextProjects.findIndex((p) => p.id === currentProjectId);
    if (idx < 0) return false;
    const updated = fn(nextProjects[idx]);
    if (!updated) return false;
    nextProjects = nextProjects.map((p, i) => (i === idx ? updated : p));
    return true;
  };

  for (const action of actions) {
    if (!action || typeof action.type !== 'string') continue;

    if (action.type === 'create_project' && action.title?.trim()) {
      let targetFolderId: string | null = null;
      if (action.folderName?.trim()) {
        const cleanFolder = action.folderName.trim();
        const existing = nextFolders.find(
          (f) => f.name.toLowerCase() === cleanFolder.toLowerCase()
        );
        if (existing) {
          targetFolderId = existing.id;
        } else {
          const fRes = createFolder(nextFolders, cleanFolder, FOLDER_TINTS[0].hex);
          if (fRes) {
            nextFolders = fRes.folders;
            targetFolderId = fRes.created.id;
          }
        }
      }

      const createdRes = createProject(nextProjects, {
        title: action.title.trim(),
        summary: action.summary?.trim() || '',
        folderId: targetFolderId,
        priority: action.priority ?? 'medium',
        dueDate: action.dueDate || '2026-12-30',
        tintHex: FOLDER_TINTS[0].hex,
        initialTasks: Array.isArray(action.tasks) ? action.tasks : [],
      });
      if (createdRes) {
        nextProjects = createdRes.projects;
        currentProjectId = createdRes.created.id;
        summaryLines.push(`Creat el projecte «${createdRes.created.title}»`);
      }
      continue;
    }

    if (action.type === 'update_meta') {
      const ok = updateActive((p) => ({
        ...p,
        title: action.title?.trim() || p.title,
        summary: action.summary?.trim() || p.summary,
        status:
          action.status === 'active' || action.status === 'paused' || action.status === 'completed'
            ? action.status
            : p.status,
        priority:
          action.priority === 'high' || action.priority === 'medium' || action.priority === 'low'
            ? action.priority
            : p.priority,
        dueDate: action.dueDate?.trim() || p.dueDate,
        updatedAt: new Date().toISOString(),
      }));
      if (ok) summaryLines.push('Actualitzades les dades del projecte');
      continue;
    }

    if (action.type === 'add_tasks' && Array.isArray(action.tasks)) {
      const col: TaskColumn =
        action.column === 'doing' || action.column === 'done' ? action.column : 'todo';
      let count = 0;
      updateActive((p) => {
        let cur = p;
        for (const t of action.tasks!) {
          if (typeof t === 'string' && t.trim()) {
            const res = addProjectTask(cur, t, col);
            if (res) {
              cur = res;
              count += 1;
            }
          }
        }
        return cur;
      });
      if (count > 0) summaryLines.push(`Afegides ${count} tasques`);
      continue;
    }

    if (action.type === 'set_task_column' && action.taskTitleMatch?.trim()) {
      const needle = action.taskTitleMatch.trim().toLowerCase();
      const targetCol: TaskColumn =
        action.column === 'doing' || action.column === 'done' ? action.column : 'todo';
      const ok = updateActive((p) => {
        const match = p.tasks.find((t) => t.title.toLowerCase().includes(needle));
        if (!match) return null;
        return moveTaskToColumn(p, match.id, targetCol);
      });
      if (ok) {
        summaryLines.push(
          `Moguda «${action.taskTitleMatch.trim()}» a ${
            targetCol === 'done' ? 'Fet' : targetCol === 'doing' ? 'En curs' : 'Per fer'
          }`
        );
      }
      continue;
    }

    if (action.type === 'remove_task' && action.taskTitleMatch?.trim()) {
      const needle = action.taskTitleMatch.trim().toLowerCase();
      const ok = updateActive((p) => {
        const filtered = p.tasks.filter((t) => !t.title.toLowerCase().includes(needle));
        if (filtered.length === p.tasks.length) return null;
        return {
          ...p,
          tasks: filtered,
          updatedAt: new Date().toISOString(),
        };
      });
      if (ok) summaryLines.push(`Eliminada tasca «${action.taskTitleMatch.trim()}»`);
      continue;
    }

    if (action.type === 'upsert_doc' && action.title?.trim()) {
      const docTitle = action.title.trim();
      const docContent = (action.content ?? '').trim();
      updateActive((p) => {
        const existing = p.docs.find(
          (d) => d.title.toLowerCase() === docTitle.toLowerCase()
        );
        if (existing) {
          touchedDocId = existing.id;
          return updateProjectDocFull(p, existing.id, {
            title: docTitle,
            content: docContent,
          });
        }
        const added = addProjectDoc(p, docTitle, docContent);
        if (added) {
          touchedDocId = added.docs[0]?.id ?? null;
        }
        return added;
      });
      summaryLines.push(`Document «${docTitle}» preparat a l’editor`);
      continue;
    }

    if (action.type === 'add_link' && action.label?.trim() && action.url?.trim()) {
      const ok = updateActive((p) => addProjectLink(p, action.label!, action.url!));
      if (ok) summaryLines.push(`Afegit enllaç «${action.label.trim()}»`);
      continue;
    }

    if (action.type === 'add_log' && action.text?.trim()) {
      const ok = updateActive((p) => addProgressLog(p, action.text!));
      if (ok) summaryLines.push('Afegida entrada al registre de seguiment');
      continue;
    }

    if (action.type === 'create_version' && action.message?.trim()) {
      let createdTag = action.tag?.trim() || '';
      const ok = updateActive((p) => {
        const res = createProjectVersion(p, action.message!, action.tag);
        if (res && !createdTag) createdTag = res.versions[0]?.tag ?? '';
        return res;
      });
      if (ok) summaryLines.push(`Desada versió ${createdTag || 'nova'}`);
    }
  }

  return {
    nextState: {
      ...state,
      folders: nextFolders,
      projects: nextProjects,
    },
    activeProjectId: currentProjectId,
    activeDocId: touchedDocId,
    summaryLines,
  };
}
