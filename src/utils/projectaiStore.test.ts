import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addProgressLog,
  addProjectDoc,
  addProjectFile,
  addProjectLink,
  addProjectTask,
  applyAiActionsToState,
  computeProjectProgress,
  createEmptyState,
  createFolder,
  createProject,
  createProjectVersion,
  deleteFolder,
  filterProjects,
  getTaskColumn,
  mergeProjects,
  moveTaskToColumn,
  reorderProjectFiles,
  restoreProjectVersion,
  sanitizeSafeHttpUrl,
  toggleProjectTask,
  updateProjectDocFull,
  updateProjectTaskTitle,
} from './projectaiStore';
import {
  KONAMI_SEQUENCE,
  advanceKonamiBuffer,
  getSecretTitleWhisper,
} from './secretEasterEggs';

test('createEmptyState starts completely empty with folders and projects', () => {
  const empty = createEmptyState();
  assert.equal(empty.folders.length, 0);
  assert.equal(empty.projects.length, 0);
  assert.equal(empty.hasEnteredWorkspace, false);
});

test('createProject initializes v1.0 version snapshot and visual column movement works', () => {
  const res = createProject([], {
    title: 'App Mòbil',
    summary: 'Primera versió',
    folderId: null,
    priority: 'high',
    dueDate: '2026-12-30',
    tintHex: '#e2e8f0',
    initialTasks: ['Disseny', 'Backend'],
  });
  assert.ok(res);
  assert.equal(res.created.versions.length, 1);
  assert.equal(res.created.versions[0].tag, 'v1.0');
  assert.equal(getTaskColumn(res.created.tasks[0]), 'todo');

  // Drag task to "doing", then "done"
  const inDoing = moveTaskToColumn(res.created, res.created.tasks[0].id, 'doing');
  assert.equal(getTaskColumn(inDoing.tasks[1]), 'doing');
  assert.equal(computeProjectProgress(inDoing).percent, 0);

  const inDone = moveTaskToColumn(inDoing, res.created.tasks[0].id, 'done');
  assert.equal(computeProjectProgress(inDone).percent, 50);

  const toggled = toggleProjectTask(res.created, res.created.tasks[0].id);
  assert.equal(computeProjectProgress(toggled).percent, 50);

  const renamed = updateProjectTaskTitle(res.created, res.created.tasks[0].id, 'Disseny Final');
  assert.equal(renamed.tasks[0].title, 'Disseny Final');
});

test('files reordering, live doc editor updates, links, and version restore work', () => {
  const created = createProject([], {
    title: 'Projecte Hub',
    summary: 'Tot en un',
    folderId: null,
    priority: 'medium',
    dueDate: '2026-12-30',
    tintHex: '#10b981',
    initialTasks: ['Fita 1'],
  });
  assert.ok(created);
  let p = created.created;

  p = addProjectFile(p, {
    name: 'primer.md',
    sizeBytes: 1240,
    mimeType: 'text/markdown',
    textPreview: '# Primer',
  })!;
  p = addProjectFile(p, {
    name: 'segon.png',
    sizeBytes: 2400,
    mimeType: 'image/png',
  })!;
  assert.equal(p.files.length, 2);
  assert.equal(p.files[0].name, 'segon.png');

  p = reorderProjectFiles(p, p.files[0].id, p.files[1].id);
  assert.equal(p.files[0].name, 'primer.md');

  p = addProjectDoc(p, 'Arquitectura', 'Detalls tècnics')!;
  p = updateProjectDocFull(p, p.docs[0].id, {
    title: 'Arquitectura v2',
    content: 'Nova especificació',
  });
  assert.equal(p.docs[0].title, 'Arquitectura v2');
  assert.equal(p.docs[0].content, 'Nova especificació');

  assert.equal(sanitizeSafeHttpUrl('javascript:alert(1)'), null);
  p = addProjectLink(p, 'Figma', 'figma.com/file/123')!;
  assert.equal(p.links[0].url, 'https://figma.com/file/123');

  p = createProjectVersion(p, 'Afegits fitxers i doc')!;
  assert.equal(p.versions.length, 2);
  assert.equal(p.versions[0].tag, 'v1.1');

  p = addProjectTask(p, 'Tasca extra')!;
  const v10 = p.versions.find((v) => v.tag === 'v1.0')!;
  const restored = restoreProjectVersion(p, v10.id)!;
  assert.equal(restored.tasks.length, 1);
  assert.equal(restored.files.length, 0);
  assert.equal(restored.docs.length, 0);
});

test('applyAiActionsToState executes multi-step AI mutations on workspace and active project', () => {
  const empty = createEmptyState();
  const res1 = applyAiActionsToState(empty, null, [
    {
      type: 'create_project',
      title: 'Campanya Tardor',
      folderName: 'Màrqueting',
      priority: 'high',
      tasks: ['Definir missatges', 'Preparar visuals'],
    },
    {
      type: 'set_task_column',
      taskTitleMatch: 'Definir missatges',
      column: 'doing',
    },
    {
      type: 'upsert_doc',
      title: 'Brief Creatiu',
      content: '# Objectius\n- Llançament net',
    },
    {
      type: 'create_version',
      message: 'Pla inicial generat per La Gelatina',
    },
  ]);

  assert.equal(res1.nextState.folders.length, 1);
  assert.equal(res1.nextState.folders[0].name, 'Màrqueting');
  assert.equal(res1.nextState.projects.length, 1);
  const proj = res1.nextState.projects[0];
  assert.equal(proj.title, 'Campanya Tardor');
  assert.equal(proj.docs.length, 1);
  assert.equal(proj.docs[0].title, 'Brief Creatiu');
  assert.equal(proj.versions[0].tag, 'v1.1');
  const movedTask = proj.tasks.find((t) => t.title === 'Definir missatges')!;
  assert.equal(getTaskColumn(movedTask), 'doing');
  assert.ok(res1.activeDocId);
  assert.equal(res1.summaryLines.length, 4);
});

test('mergeProjects unifies tasks, files, docs, links, logs, and creates merge version', () => {
  const a = createProject([], {
    title: 'Alpha',
    summary: 'Part A',
    folderId: null,
    priority: 'medium',
    dueDate: '2026-12-20',
    tintHex: '#e2e8f0',
    initialTasks: ['T1'],
  })!.created;
  const aWithFile = addProjectFile(a, {
    name: 'logo.svg',
    sizeBytes: 400,
    mimeType: 'image/svg+xml',
  })!;

  const b = createProject([], {
    title: 'Beta',
    summary: 'Part B',
    folderId: null,
    priority: 'high',
    dueDate: '2026-12-15',
    tintHex: '#f43f5e',
    initialTasks: ['T2', 'T3'],
  })!.created;
  const bWithDoc = addProjectDoc(b, 'Notes Beta', 'Contingut')!;

  const mergedRes = mergeProjects([aWithFile, bWithDoc], {
    sourceIds: [aWithFile.id, bWithDoc.id],
    newTitle: 'Alpha + Beta',
    targetFolderId: null,
    removeOriginals: true,
  });

  assert.ok(mergedRes);
  assert.equal(mergedRes.projects.length, 1);
  assert.equal(mergedRes.merged.tasks.length, 3);
  assert.equal(mergedRes.merged.files.length, 1);
  assert.equal(mergedRes.merged.docs.length, 1);
  assert.equal(mergedRes.merged.priority, 'high');
  assert.equal(mergedRes.merged.versions[0].tag, 'v1.0');
});

test('folders and filtering work on user-created data', () => {
  const folderRes = createFolder([], 'Client X', '#334155')!;
  const p = createProject([], {
    title: 'Web Client X',
    summary: 'Disseny complet',
    folderId: folderRes.created.id,
    priority: 'medium',
    dueDate: '2026-12-28',
    tintHex: '#334155',
    initialTasks: [],
  })!.created;

  assert.equal(
    filterProjects([p], {
      folderFilter: folderRes.created.id,
      statusFilter: 'all',
      query: 'web',
    }).length,
    1
  );

  assert.equal(p.logs.length, 0);
  const logAdded = addProgressLog(p, 'Reunió feta')!;
  assert.equal(logAdded.logs.length, 1);

  const afterDel = deleteFolder(
    {
      ...createEmptyState(),
      folders: folderRes.folders,
      projects: [p],
    },
    folderRes.created.id
  );
  assert.equal(afterDel.folders.length, 0);
  assert.equal(afterDel.projects[0].folderId, null);
});

test('secret Easter egg Konami buffer and title whispers behave cleanly', () => {
  let buffer: string[] = [];
  let triggered = false;
  for (const key of KONAMI_SEQUENCE) {
    const step = advanceKonamiBuffer(buffer, key === 'b' ? 'B' : key);
    buffer = step.nextBuffer;
    triggered = step.triggered;
  }
  assert.equal(triggered, true);
  assert.equal(buffer.length, 0);

  const partial = advanceKonamiBuffer(['ArrowUp'], 'ArrowDown');
  assert.equal(partial.triggered, false);
  assert.deepEqual(partial.nextBuffer, ['ArrowUp', 'ArrowDown']);

  assert.match(getSecretTitleWhisper('Operació Gelatina') ?? '', /Sindicat/);
  assert.match(getSecretTitleWhisper('Projecte 42') ?? '', /resposta definitiva/);
  assert.equal(getSecretTitleWhisper('Nou Projecte Normal'), null);
});

