import test from 'node:test';
import assert from 'node:assert/strict';
import {
  projectToSnapshot,
  runGelatinNaturalAction,
} from './gelatinNaturalEngine';
import { createProject } from './projectaiStore';
import { HIDDEN_ERROR_CODES, getGelatinErrorSpec } from './gelatinErrors';

test('runGelatinNaturalAction creates truly blank project unless explicit tasks dictated', () => {
  const blank = runGelatinNaturalAction({
    actionType: 'create_starter_project',
    focusHint: '',
    workspaceProjectCount: 0,
    activeProject: null,
  });

  assert.equal(blank.actions.length, 1);
  assert.equal(blank.actions[0].type, 'create_project');
  assert.equal(blank.actions[0].summary, '');
  assert.equal(blank.actions[0].tasks?.length, 0);

  const dictated = runGelatinNaturalAction({
    actionType: 'create_starter_project',
    focusHint: 'Podcast: guió, gravació',
    workspaceProjectCount: 1,
    activeProject: null,
  });
  assert.equal(dictated.actions[0].title, 'Podcast');
  assert.deepEqual(dictated.actions[0].tasks, ['guió', 'gravació']);
});

test('runGelatinNaturalAction handles all 4 studio action buttons without canned prose', () => {
  const created = createProject([], {
    title: 'Web Transparent',
    summary: '',
    folderId: null,
    priority: 'medium',
    dueDate: '2026-12-30',
    tintHex: '#e2e8f0',
    initialTasks: ['Disseny inicial'],
  })!.created;
  const snap = projectToSnapshot(created);

  const t = runGelatinNaturalAction({
    actionType: 'generate_tasks',
    focusHint: '',
    workspaceProjectCount: 1,
    activeProject: snap,
  });
  assert.equal(t.actions[0].type, 'add_tasks');
  assert.deepEqual(t.actions[0].tasks, [
    'Fita en blanc 2',
    'Fita en blanc 3',
    'Fita en blanc 4',
  ]);

  const w = runGelatinNaturalAction({
    actionType: 'write_doc',
    focusHint: 'Especificació pròpia',
    workspaceProjectCount: 1,
    activeProject: snap,
  });
  assert.equal(w.actions[0].type, 'upsert_doc');
  assert.equal(w.actions[0].title, 'Especificació pròpia');
  assert.equal(w.actions[0].content, '');

  const org = runGelatinNaturalAction({
    actionType: 'organize_board',
    workspaceProjectCount: 1,
    activeProject: snap,
  });
  assert.ok(org.actions.some((a) => a.type === 'set_task_column' && a.column === 'doing'));
  assert.ok(org.actions.some((a) => a.type === 'add_log'));

  const ver = runGelatinNaturalAction({
    actionType: 'summarize_version',
    workspaceProjectCount: 1,
    activeProject: snap,
  });
  assert.equal(ver.actions[0].type, 'create_version');
});

test('runGelatinNaturalAction parses Catalan natural-language instructions and hidden error codes', () => {
  const created = createProject([], {
    title: 'Campanya Estiu',
    summary: '',
    folderId: null,
    priority: 'medium',
    dueDate: '2026-12-30',
    tintHex: '#e2e8f0',
    initialTasks: ['Preparar guió'],
  })!.created;
  const snap = projectToSnapshot(created);

  const res = runGelatinNaturalAction({
    actionType: 'natural_command',
    focusHint: 'Urgent: Preparar guió feta, tasques: Gravar àudio, Editar clip i desa versió',
    workspaceProjectCount: 1,
    activeProject: snap,
  });

  assert.ok(res.actions.some((a) => a.type === 'update_meta' && a.priority === 'high'));
  assert.ok(res.actions.some((a) => a.type === 'set_task_column' && a.column === 'done'));
  assert.ok(res.actions.some((a) => a.type === 'add_tasks' && (a.tasks?.length ?? 0) >= 2));
  assert.ok(res.actions.some((a) => a.type === 'create_version'));

  const errRes = runGelatinNaturalAction({
    actionType: 'natural_command',
    focusHint: 'error 451',
    workspaceProjectCount: 1,
    activeProject: snap,
  });
  assert.equal(errRes.errorPreviewCode, 451);
  assert.equal(errRes.actions.length, 0);

  for (const code of HIDDEN_ERROR_CODES) {
    const spec = getGelatinErrorSpec(code);
    assert.equal(spec.code, code);
    assert.ok(spec.excuses.length >= 2);
  }
});
