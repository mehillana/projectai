import { useEffect, useMemo, useRef, useState } from 'react';
import { GitMerge, Plus, Search, Sparkles, X } from 'lucide-react';
import { FolderSidebar } from './components/FolderSidebar';
import { GelatinDefs } from './components/GelatinDefs';
import { GelatinErrorScreen } from './components/GelatinErrorScreen';
import { LandingPage } from './components/LandingPage';
import { MergeModal } from './components/MergeModal';
import { NewProjectModal } from './components/NewProjectModal';
import { ProjectCard } from './components/ProjectCard';
import { ProjectStudio } from './components/ProjectStudio';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  GelatinAiAction,
  Project,
  ProjectStatus,
  ProjectaiState,
  TaskColumn,
  addProgressLog,
  addProjectDoc,
  addProjectFile,
  addProjectLink,
  addProjectTask,
  applyAiActionsToState,
  computeProjectProgress,
  createFolder,
  createProject,
  createProjectVersion,
  deleteFolder,
  deleteProjectDoc,
  filterProjects,
  loadProjectaiState,
  mergeProjects,
  moveTaskToColumn,
  removeProjectFile,
  reorderProjectFiles,
  restoreProjectVersion,
  saveProjectaiState,
  updateProjectDocFull,
  updateProjectTaskTitle,
} from './utils/projectaiStore';
import { advanceKonamiBuffer } from './utils/secretEasterEggs';
import { runGelatinNaturalAction } from './utils/gelatinNaturalEngine';
import { PROJECTAI_BACKDROPS } from './utils/backdrops';

// L'app pot viure a l'arrel (projectai.mehillana.cat) o dins de la carpeta /projectai/
const BASE_PATH =
  typeof window !== 'undefined' && /^\/projectai(?=\/|$)/.test(window.location.pathname) ? '/projectai/' : '/';

function toAppPath(pathname: string): string {
  return pathname.replace(/^\/projectai(?=\/|$)/, '') || '/';
}

function isUnknownPath(pathname: string): boolean {
  const appPath = toAppPath(pathname);
  return appPath !== '/' && appPath !== '/index.html';
}
export default function App() {
  const [state, setState] = useState<ProjectaiState>(() => {
    const loaded = loadProjectaiState();
    const autostart =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';
    return autostart ? { ...loaded, hasEnteredWorkspace: true } : loaded;
  });

  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [folderFilter, setFolderFilter] = useState<'all' | 'unassigned' | string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Merge state
  const [isMergeMode, setIsMergeMode] = useState(false);
  const [mergeSelection, setMergeSelection] = useState<string[]>([]);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);

  // Full Embedded Visual Project Studio (No popup dialog)
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [backdropImageError, setBackdropImageError] = useState(false);

  // Starter Project 1-Click Natural-Language Engine (zero API)
  const [starterTopicInput, setStarterTopicInput] = useState('');
  const [activeErrorCode, setActiveErrorCode] = useState<number | null>(null);

  // Silent secret Easter egg states
  const konamiBufferRef = useRef<string[]>([]);
  const [zeroGravityMode, setZeroGravityMode] = useState(false);
  const [logoTapCount, setLogoTapCount] = useState(0);
  const [secretToast, setSecretToast] = useState<string | null>(null);

  // Fons d'imatge disponibles: només s'ofereixen els que realment es poden carregar.
  // Si no se'n pot carregar cap, el selector de fons desapareix.
  const [availableBackdropIds, setAvailableBackdropIds] = useState<string[]>(['blank']);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      PROJECTAI_BACKDROPS.map(
        (bg) =>
          new Promise<string | null>((resolve) => {
            if (!bg.imageUrl) return resolve(bg.id);
            const img = new Image();
            img.onload = () => resolve(bg.id);
            img.onerror = () => resolve(null);
            img.src = bg.imageUrl;
          })
      )
    ).then((ids) => {
      if (!cancelled) setAvailableBackdropIds(ids.filter((id): id is string => id !== null));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectableBackdrops = useMemo(
    () => PROJECTAI_BACKDROPS.filter((b) => availableBackdropIds.includes(b.id)),
    [availableBackdropIds]
  );

  const activeBackdrop = useMemo(
    () =>
      selectableBackdrops.find((b) => b.id === state.backdropId) ?? PROJECTAI_BACKDROPS[0],
    [state.backdropId, selectableBackdrops]
  );

  useEffect(() => {
    saveProjectaiState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    // Landing always stays pure white; dark class only applies on dark workspace backdrops
    if (state.hasEnteredWorkspace && activeBackdrop.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [activeBackdrop.isDark, state.hasEnteredWorkspace]);

  useEffect(() => {
    setBackdropImageError(false);
  }, [activeBackdrop.imageUrl]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const zeroGravityRef = useRef(zeroGravityMode);
  zeroGravityRef.current = zeroGravityMode;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const { nextBuffer, triggered } = advanceKonamiBuffer(
        konamiBufferRef.current,
        e.key
      );
      konamiBufferRef.current = nextBuffer;
      if (triggered) {
        const next = !zeroGravityRef.current;
        setZeroGravityMode(next);
        setSecretToast(
          next
            ? 'Protocol Secret de Gelatina activat. Gravedad reduïda al 12%.'
            : 'Gravedad restaurada. Ningú no ha vist res.'
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredProjects = useMemo(
    () =>
      filterProjects(state.projects, {
        folderFilter,
        statusFilter,
        query: searchQuery,
      }),
    [state.projects, folderFilter, statusFilter, searchQuery]
  );

  const openProject = useMemo(
    () => state.projects.find((p) => p.id === openProjectId) ?? null,
    [state.projects, openProjectId]
  );

  const selectedMergeProjects = useMemo(
    () => state.projects.filter((p) => mergeSelection.includes(p.id)),
    [state.projects, mergeSelection]
  );

  const overallStats = useMemo(() => {
    const total = state.projects.length;
    const active = state.projects.filter((p) => p.status === 'active').length;
    const completed = state.projects.filter((p) => p.status === 'completed').length;
    const avgProgress =
      total === 0
        ? 0
        : Math.round(
            state.projects.reduce((acc, p) => acc + computeProjectProgress(p).percent, 0) /
              total
          );
    return { total, active, completed, avgProgress };
  }, [state.projects]);

  const updateSingleProject = (
    projectId: string,
    updater: (project: Project) => Project
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? updater(p) : p)),
    }));
  };

  const handleCreateFolder = (name: string, tintHex: string) => {
    setState((prev) => {
      const res = createFolder(prev.folders, name, tintHex);
      if (!res) return prev;
      return { ...prev, folders: res.folders };
    });
  };

  const handleDeleteFolder = (folderId: string) => {
    setState((prev) => deleteFolder(prev, folderId));
    if (folderFilter === folderId) setFolderFilter('all');
  };

  const handleMoveToFolder = (projectId: string, targetFolderId: string | null) => {
    updateSingleProject(projectId, (p) => ({
      ...p,
      folderId: targetFolderId,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleCreateProject = (input: Parameters<typeof createProject>[1]) => {
    const res = createProject(state.projects, input);
    if (!res) return;
    setState((prev) => ({ ...prev, projects: res.projects }));
    setOpenProjectId(res.created.id);
    setSelectedDocId(null);
  };

  const handleConfirmMerge = (options: Parameters<typeof mergeProjects>[1]) => {
    const res = mergeProjects(state.projects, options);
    if (!res) return;
    setState((prev) => ({ ...prev, projects: res.projects }));
    setOpenProjectId(res.merged.id);
    setSelectedDocId(res.merged.docs[0]?.id ?? null);
    setIsMergeModalOpen(false);
    setIsMergeMode(false);
    setMergeSelection([]);
  };

  const handleExecuteAiActions = (actions: GelatinAiAction[]): string[] => {
    const outcome = applyAiActionsToState(state, openProjectId, actions);
    setState(outcome.nextState);
    if (outcome.activeProjectId && outcome.activeProjectId !== openProjectId) {
      setOpenProjectId(outcome.activeProjectId);
    }
    if (outcome.activeDocId) {
      setSelectedDocId(outcome.activeDocId);
    }
    return outcome.summaryLines;
  };

  const handleCreateStarterNatural = () => {
    const result = runGelatinNaturalAction({
      actionType: 'create_starter_project',
      focusHint: starterTopicInput.trim(),
      workspaceProjectCount: state.projects.length,
      activeProject: null,
    });
    if (result.actions.length > 0) {
      handleExecuteAiActions(result.actions);
      setStarterTopicInput('');
    }
  };

  const triggerErrorScreen = (code: number) => {
    setActiveErrorCode(code);
  };

  const navigateHome = (enterWorkspace = false) => {
    setActiveErrorCode(null);
    if (typeof window !== 'undefined' && toAppPath(window.location.pathname) !== '/') {
      window.history.pushState({}, '', BASE_PATH);
      setCurrentPath(BASE_PATH);
    }
    if (enterWorkspace) {
      setState((prev) => ({ ...prev, hasEnteredWorkspace: true }));
    }
  };

  const activeFolderLabel =
    folderFilter === 'all'
      ? 'Tots els projectes'
      : folderFilter === 'unassigned'
        ? 'Sense carpeta'
        : state.folders.find((f) => f.id === folderFilter)?.name ?? 'Carpeta';

  const hasSavedData = state.folders.length > 0 || state.projects.length > 0;
  const isNotFound = isUnknownPath(currentPath);
  const pathErrorMatch = toAppPath(currentPath).match(/^\/error\/(\d{3})$/);
  const resolvedErrorCode =
    activeErrorCode ??
    (pathErrorMatch ? Number(pathErrorMatch[1]) : isNotFound ? 404 : null);

  return (
    <div
      data-clarity={state.gelatinClarity}
      className={`relative min-h-screen overflow-x-hidden ${
        zeroGravityMode ? 'animate-zero-gravity' : ''
      }`}
    >
      <GelatinDefs clarity={state.gelatinClarity} />

      {/* Backdrop Rendering: Pure white on Landing/Blank, luminous orbital on Galaxy, or photography */}
      {state.hasEnteredWorkspace && (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
          {activeBackdrop.id === 'blank' ? (
            <div
              className="h-full w-full"
              style={{
                background:
                  'radial-gradient(60% 50% at 80% 15%, rgba(226,232,240,0.45) 0%, rgba(255,255,255,0) 70%), #ffffff',
              }}
            />
          ) : !backdropImageError && activeBackdrop.imageUrl ? (
            <>
              <img
                src={activeBackdrop.imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setBackdropImageError(true)}
                className="h-full w-full object-cover transition-opacity duration-500"
              />
              <div
                className={`absolute inset-0 ${
                  activeBackdrop.isDark ? 'bg-slate-950/38' : 'bg-white/22'
                }`}
              />
            </>
          ) : (
            <div className="h-full w-full bg-white" />
          )}
        </div>
      )}

      {secretToast && (
        <div
          role="status"
          className="fixed top-20 right-6 z-50 gelatin-surface-strong rounded-2xl px-4 py-2.5 flex items-center gap-3 text-xs font-bold text-slate-950 dark:text-white animate-jelly-pop"
        >
          <span>{secretToast}</span>
          <button
            type="button"
            onClick={() => setSecretToast(null)}
            aria-label="Tancar avís secret"
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {resolvedErrorCode !== null ? (
        <GelatinErrorScreen
          initialCode={resolvedErrorCode}
          missingPath={isNotFound ? currentPath : undefined}
          onGoHome={() => navigateHome(false)}
        />
      ) : !state.hasEnteredWorkspace ? (
        <LandingPage
          hasSavedData={hasSavedData}
          onEnterWorkspace={() =>
            setState((prev) => ({ ...prev, hasEnteredWorkspace: true }))
          }
          onTriggerErrorPreview={(code) => triggerErrorScreen(code)}
        />
      ) : (
        <>
          {/* Strict 3-Zone Top Bar Contract */}
          <header className="sticky top-0 z-40 px-4 sm:px-8 pt-3">
            <div className="max-w-[1680px] mx-auto gelatin-surface rounded-[24px] px-5 h-14 flex items-center justify-between gap-8">
              <a
                href="#landing"
                onClick={(e) => {
                  e.preventDefault();
                  const nextTaps = logoTapCount + 1;
                  if (nextTaps >= 7) {
                    setLogoTapCount(0);
                    setSecretToast(
                      'Expedient Secret #07: Encara que sembli màgia, en realitat són vidre transparent i molta fe.'
                    );
                    return;
                  }
                  setLogoTapCount(nextTaps);
                  setState((prev) => ({ ...prev, hasEnteredWorkspace: false }));
                }}
                title="Tornar a la pàgina d’inici"
                className="font-display text-lg font-extrabold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
              >
                Projectai
              </a>

              <nav
                aria-label="Vistes principals"
                className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                {(
                  [
                    { id: 'all', label: 'Tauler' },
                    { id: 'active', label: 'Actius' },
                    { id: 'paused', label: 'En pausa' },
                    { id: 'completed', label: 'Completats' },
                  ] as const
                ).map((tab) => {
                  const isActive = statusFilter === tab.id && !openProject;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setOpenProjectId(null);
                        setStatusFilter(tab.id);
                      }}
                      className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'border-slate-950 dark:border-white text-slate-950 dark:text-white'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setIsNewProjectOpen(true)}
                  data-testid="header-new-project-btn"
                  className="gelatin-squish px-4 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nou projecte</span>
                </button>
              </div>
            </div>
          </header>

          {/* Spacious, Open, Immersive Workspace */}
          <main
            id="top"
            className={`relative z-10 max-w-[1680px] mx-auto px-4 sm:px-8 py-6 pb-16 ${
              openProject
                ? 'block'
                : 'grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start'
            }`}
          >
            {openProject ? (
              <ProjectStudio
                project={openProject}
                folders={state.folders}
                selectedDocId={selectedDocId}
                onSelectDocId={setSelectedDocId}
                onBackToGrid={() => setOpenProjectId(null)}
                onUpdateProject={(updated) =>
                  updateSingleProject(updated.id, () => ({
                    ...updated,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                onMoveTaskToColumn={(
                  pid: string,
                  tid: string,
                  col: TaskColumn,
                  targetTid?: string
                ) =>
                  updateSingleProject(pid, (p) => moveTaskToColumn(p, tid, col, targetTid))
                }
                onAddTask={(pid, title, col) =>
                  updateSingleProject(pid, (p) => addProjectTask(p, title, col) ?? p)
                }
                onRenameTask={(pid, tid, newTitle) =>
                  updateSingleProject(pid, (p) => updateProjectTaskTitle(p, tid, newTitle))
                }
                onDeleteTask={(pid, tid) =>
                  updateSingleProject(pid, (p) => ({
                    ...p,
                    tasks: p.tasks.filter((t) => t.id !== tid),
                    updatedAt: new Date().toISOString(),
                  }))
                }
                onAddLog={(pid, text) =>
                  updateSingleProject(pid, (p) => addProgressLog(p, text) ?? p)
                }
                onAddFile={(pid, file) =>
                  updateSingleProject(pid, (p) => addProjectFile(p, file) ?? p)
                }
                onRemoveFile={(pid, fid) =>
                  updateSingleProject(pid, (p) => removeProjectFile(p, fid))
                }
                onReorderFiles={(pid, srcId, tgtId) =>
                  updateSingleProject(pid, (p) => reorderProjectFiles(p, srcId, tgtId))
                }
                onAddDoc={(pid, title, content) => {
                  let newDocId: string | null = null;
                  updateSingleProject(pid, (p) => {
                    const res = addProjectDoc(p, title, content);
                    if (res) {
                      newDocId = res.docs[0]?.id ?? null;
                      return res;
                    }
                    return p;
                  });
                  if (newDocId) setSelectedDocId(newDocId);
                }}
                onUpdateDocFull={(pid, docId, patch) =>
                  updateSingleProject(pid, (p) => updateProjectDocFull(p, docId, patch))
                }
                onDeleteDoc={(pid, docId) => {
                  updateSingleProject(pid, (p) => deleteProjectDoc(p, docId));
                  if (selectedDocId === docId) setSelectedDocId(null);
                }}
                onCreateVersion={(pid, message, customTag) =>
                  updateSingleProject(
                    pid,
                    (p) => createProjectVersion(p, message, customTag) ?? p
                  )
                }
                onRestoreVersion={(pid, vid) =>
                  updateSingleProject(pid, (p) => restoreProjectVersion(p, vid) ?? p)
                }
                onAddLink={(pid, label, url) => {
                  let added = false;
                  updateSingleProject(pid, (p) => {
                    const res = addProjectLink(p, label, url);
                    if (res) {
                      added = true;
                      return res;
                    }
                    return p;
                  });
                  return added;
                }}
                onRemoveLink={(pid, lid) =>
                  updateSingleProject(pid, (p) => ({
                    ...p,
                    links: p.links.filter((l) => l.id !== lid),
                    updatedAt: new Date().toISOString(),
                  }))
                }
                onDeleteProject={(pid) =>
                  setState((prev) => ({
                    ...prev,
                    projects: prev.projects.filter((p) => p.id !== pid),
                  }))
                }
                onExecuteAiActions={handleExecuteAiActions}
                onTriggerErrorPreview={(code) => triggerErrorScreen(code)}
              />
            ) : (
              <>
                <FolderSidebar
                  folders={state.folders}
                  projects={state.projects}
                  activeFolderFilter={folderFilter}
                  onSelectFolder={(next) => {
                    setFolderFilter(next);
                    setOpenProjectId(null);
                  }}
                  onCreateFolder={handleCreateFolder}
                  onDeleteFolder={handleDeleteFolder}
                  onDropProjectToFolder={handleMoveToFolder}
                />

                <section aria-label="Projectes i seguiment" className="space-y-5 min-w-0">
                  <div className="gelatin-surface rounded-[32px] p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                          {activeFolderLabel}
                        </h1>
                        <p className="text-xs font-medium text-slate-800/85 dark:text-slate-200/85 font-mono-tabular">
                          {overallStats.total}{' '}
                          {overallStats.total === 1 ? 'projecte' : 'projectes'} ·{' '}
                          {overallStats.active}{' '}
                          {overallStats.active === 1 ? 'actiu' : 'actius'} ·{' '}
                          {overallStats.completed}{' '}
                          {overallStats.completed === 1 ? 'completat' : 'completats'} ·{' '}
                          {overallStats.avgProgress}% mitjana global
                        </p>
                        <div
                          role="group"
                          aria-label="Filtre d’estat mòbil"
                          className="flex md:hidden flex-wrap items-center gap-1.5 pt-1"
                        >
                          {(
                            [
                              { id: 'all', label: 'Tauler' },
                              { id: 'active', label: 'Actius' },
                              { id: 'paused', label: 'En pausa' },
                              { id: 'completed', label: 'Completats' },
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setStatusFilter(tab.id)}
                              aria-pressed={statusFilter === tab.id}
                              className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer ${
                                statusFilter === tab.id
                                  ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950'
                                  : 'bg-white/50 dark:bg-white/10 text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div
                          role="group"
                          aria-label="Transparència de la gelatina"
                          className="flex items-center gap-0.5 p-1 rounded-xl bg-white/40 dark:bg-slate-950/40 border border-white/55 dark:border-white/15"
                        >
                          {(
                            [
                              { id: 'crystal', label: 'Cristall' },
                              { id: 'jelly', label: 'Gelatina' },
                              { id: 'ultra', label: 'Ultra' },
                              { id: 'silk', label: 'Seda' },
                            ] as const
                          ).map((mode) => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() =>
                                setState((prev) => ({ ...prev, gelatinClarity: mode.id }))
                              }
                              aria-pressed={state.gelatinClarity === mode.id}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                state.gelatinClarity === mode.id
                                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>

                        {selectableBackdrops.length > 1 && (
                        <>
                        <label htmlFor="backdrop-picker" className="sr-only">
                          Fons atmosfèric
                        </label>
                        <select
                          id="backdrop-picker"
                          value={activeBackdrop.id}
                          onChange={(e) =>
                            setState((prev) => ({ ...prev, backdropId: e.target.value }))
                          }
                          className="px-3 py-1.5 rounded-xl bg-white/55 dark:bg-slate-900/60 border border-white/60 dark:border-white/15 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                        >
                          {selectableBackdrops.map((bg) => (
                            <option key={bg.id} value={bg.id}>
                              Fons: {bg.name}
                            </option>
                          ))}
                        </select>
                        </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-white/40 dark:border-white/12">
                      <div className="relative flex-1 max-w-md">
                        <Search
                          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-300 pointer-events-none"
                          aria-hidden="true"
                        />
                        <label htmlFor="search-projects" className="sr-only">
                          Cercar projectes, fitxers o tasques
                        </label>
                        <input
                          id="search-projects"
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cerca projectes, fitxers, docs o tasques..."
                          className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white/55 dark:bg-slate-950/45 border border-white/60 dark:border-white/15 text-xs text-slate-950 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/40 dark:focus:ring-white/40"
                        />
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <PWAInstallButton />
                        <button
                          type="button"
                          disabled={state.projects.length < 2}
                          onClick={() => {
                            setIsMergeMode((v) => !v);
                            setMergeSelection([]);
                          }}
                          aria-pressed={isMergeMode}
                          className={`gelatin-squish px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border ${
                            state.projects.length < 2
                              ? 'opacity-50 cursor-not-allowed bg-white/35 dark:bg-white/10 text-slate-600 dark:text-slate-400 border-white/40'
                              : isMergeMode
                                ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-transparent cursor-pointer'
                                : 'bg-white/60 dark:bg-white/15 text-slate-900 dark:text-white border-white/65 dark:border-white/20 hover:bg-white/80 cursor-pointer'
                          }`}
                        >
                          <GitMerge className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {isMergeMode ? 'Cancel·lar fusió' : 'Fusionar projectes'}
                          </span>
                        </button>

                        {isMergeMode && (
                          <button
                            type="button"
                            disabled={mergeSelection.length < 2}
                            onClick={() => setIsMergeModalOpen(true)}
                            className={`gelatin-squish px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                              mergeSelection.length >= 2
                                ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 cursor-pointer'
                                : 'bg-white/35 dark:bg-white/10 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Fusionar ({mergeSelection.length})</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isMergeMode && (
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        Selecciona com a mínim 2 projectes per unir les seves tasques, fitxers, documents i historial de versions.
                      </p>
                    )}
                  </div>

                  {/* Clean Empty State from the Start */}
                  {filteredProjects.length === 0 ? (
                    <div className="gelatin-surface rounded-[32px] p-14 text-center space-y-5">
                      <h2 className="font-display text-2xl font-extrabold text-slate-950 dark:text-white">
                        {state.projects.length === 0
                          ? 'El teu espai Projectai comença net'
                          : 'Cap projecte coincideix amb aquest filtre'}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-800/85 dark:text-slate-200/85 max-w-lg mx-auto leading-relaxed">
                        {state.projects.length === 0
                          ? 'Cap tasca falsa de mostra, cap text inventat ni cap API. Crea un projecte en blanc i escriu el que vulguis en llenguatge natural.'
                          : 'Canvia de carpeta, neteja la cerca o crea un projecte nou dins d’aquesta vista.'}
                      </p>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleCreateStarterNatural();
                        }}
                        className="max-w-md mx-auto flex items-center gap-2"
                      >
                        <label htmlFor="empty-natural-topic" className="sr-only">
                          Descriu què vols crear en llenguatge natural
                        </label>
                        <input
                          id="empty-natural-topic"
                          type="text"
                          value={starterTopicInput}
                          onChange={(e) => setStarterTopicInput(e.target.value)}
                          placeholder="Nom o tasques (ex: Podcast: guió, gravació)..."
                          className="flex-1 px-3.5 py-2.5 rounded-2xl bg-white/75 dark:bg-slate-950/50 border border-white/80 dark:border-white/15 text-xs text-slate-950 dark:text-white placeholder:text-slate-500"
                        />
                      </form>
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsNewProjectOpen(true)}
                          data-testid="empty-create-project-btn"
                          className="gelatin-squish inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>Crear primer projecte</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCreateStarterNatural}
                          data-testid="empty-ai-starter-btn"
                          className="gelatin-squish inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/75 dark:bg-white/15 border border-white/80 dark:border-white/20 text-slate-950 dark:text-white text-xs font-semibold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Obrir espai en blanc</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {filteredProjects.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          folder={state.folders.find((f) => f.id === project.folderId)}
                          folders={state.folders}
                          isMergeMode={isMergeMode}
                          isSelectedForMerge={mergeSelection.includes(project.id)}
                          onToggleMergeSelect={(id) =>
                            setMergeSelection((prev) =>
                              prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                            )
                          }
                          onOpenStudio={(id) => {
                            setOpenProjectId(id);
                            setSelectedDocId(null);
                          }}
                          onMoveToFolder={handleMoveToFolder}
                          onDragMergeDrop={(src, tgt) => {
                            setMergeSelection([src, tgt]);
                            setIsMergeModalOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </main>
        </>
      )}

      {isMergeModalOpen && selectedMergeProjects.length >= 2 && (
        <MergeModal
          selectedProjects={selectedMergeProjects}
          folders={state.folders}
          onClose={() => setIsMergeModalOpen(false)}
          onConfirmMerge={handleConfirmMerge}
        />
      )}

      {isNewProjectOpen && (
        <NewProjectModal
          folders={state.folders}
          defaultFolderId={
            folderFilter !== 'all' && folderFilter !== 'unassigned' ? folderFilter : null
          }
          onClose={() => setIsNewProjectOpen(false)}
          onCreate={handleCreateProject}
        />
      )}
    </div>
  );
}
