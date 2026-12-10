import {
  GelatinAiAction,
  Project,
  ProjectPriority,
  getTaskColumn,
} from './projectaiStore';

export type NaturalActionType =
  | 'generate_tasks'
  | 'write_doc'
  | 'organize_board'
  | 'summarize_version'
  | 'create_starter_project'
  | 'natural_command';

export interface NaturalEngineProjectSnapshot {
  title: string;
  summary: string;
  status: string;
  priority: ProjectPriority;
  tasks: Array<{ title: string; done: boolean; column: 'todo' | 'doing' | 'done' }>;
  files: string[];
  docs: Array<{ title: string; excerpt: string }>;
  versions: Array<{ tag: string; message: string }>;
}

export interface NaturalEngineResult {
  reply: string;
  actions: GelatinAiAction[];
  errorPreviewCode?: number;
}

export function projectToSnapshot(project: Project): NaturalEngineProjectSnapshot {
  return {
    title: project.title,
    summary: project.summary,
    status: project.status,
    priority: project.priority,
    tasks: project.tasks.map((t) => ({
      title: t.title,
      done: t.done,
      column: getTaskColumn(t),
    })),
    files: project.files.map((f) => f.name),
    docs: project.docs.map((d) => ({
      title: d.title,
      excerpt: d.content.slice(0, 260),
    })),
    versions: project.versions.map((v) => ({ tag: v.tag, message: v.message })),
  };
}

function extractFocusTopic(hint: string): string {
  return hint.trim().replace(/^[«"']+|[»"']+$/g, '');
}

function extractNaturalTaskPhrases(instruction: string): string[] {
  const colonSplit = instruction.split(':');
  const source = colonSplit.length > 1 ? colonSplit.slice(1).join(':') : instruction;
  const cleaned = source.replace(
    /\s+i\s+(?:desa|guarda|escriu|crea\s+(?:un\s+)?doc|versió).*$/i,
    ''
  );
  const pieces = cleaned
    .split(/,|;|\n|\bi\b(?=\s+[a-zà-ú])/i)
    .map((s) =>
      s
        .trim()
        .replace(/^[-\u2022]\s*/, '')
        .replace(
          /^(?:crea|afegeix|genera|fes|posa)\s+(?:tasques|fites|caselles)?\s*(?:de|sobre|per a|per)?\s*/i,
          ''
        )
        .trim()
    )
    .filter((s) => s.length >= 2 && s.length <= 90);
  return pieces.slice(0, 6);
}

export function runGelatinNaturalAction(params: {
  actionType: NaturalActionType;
  focusHint?: string;
  workspaceProjectCount: number;
  activeProject: NaturalEngineProjectSnapshot | null;
}): NaturalEngineResult {
  const hint = extractFocusTopic(params.focusHint ?? '');
  const proj = params.activeProject;

  // Check if user requested a humorous error code in natural language (e.g. "error 418", "error 451", "999")
  const errorMatch = hint.match(/\berror\s+(\d{3})\b/i);
  if (errorMatch) {
    const code = Number(errorMatch[1]);
    return {
      reply: `Obrint l’anomalia numèrica ${code}...`,
      actions: [],
      errorPreviewCode: code,
    };
  }

  // Always create GENUINELY BLANK projects/items unless explicit tasks were dictated!
  if (params.actionType === 'create_starter_project') {
    const num = params.workspaceProjectCount + 1;
    const rawTitle = hint
      ? hint.split(':')[0].trim().slice(0, 65)
      : `Projecte en blanc ${num}`;
    const explicitTasks = hint.includes(':') ? extractNaturalTaskPhrases(hint) : [];

    return {
      reply: `Espai en blanc «${rawTitle}» obert i llest perquè hi posis les teves idees.`,
      actions: [
        {
          type: 'create_project',
          title: rawTitle,
          summary: '',
          priority: 'medium',
          tasks: explicitTasks,
        },
      ],
    };
  }

  if (params.actionType === 'natural_command' && !proj) {
    return runGelatinNaturalAction({
      ...params,
      actionType: 'create_starter_project',
    });
  }

  if (!proj) {
    return {
      reply: 'Crea o obre primer un projecte en blanc.',
      actions: [],
    };
  }

  if (params.actionType === 'generate_tasks') {
    const parsedFromHint = hint ? extractNaturalTaskPhrases(hint) : [];
    const existing = new Set(proj.tasks.map((t) => t.title.trim().toLowerCase()));
    const freshTasks =
      parsedFromHint.length > 0
        ? parsedFromHint
        : [1, 2, 3]
            .map((offset) => {
              let idx = proj.tasks.length + offset;
              while (existing.has(`fita en blanc ${idx}`)) idx += 1;
              const label = `Fita en blanc ${idx}`;
              existing.add(label.toLowerCase());
              return label;
            });

    return {
      reply:
        parsedFromHint.length > 0
          ? `Afegides ${freshTasks.length} fites teves a «Per fer».`
          : 'Afegides 3 caselles en blanc a «Per fer» (fes clic a qualsevol per escriure).',
      actions: [{ type: 'add_tasks', tasks: freshTasks, column: 'todo' }],
    };
  }

  if (params.actionType === 'write_doc') {
    const docNum = proj.docs.length + 1;
    const docTitle = hint || `Document en blanc ${docNum}`;
    return {
      reply: `Document en blanc «${docTitle}» obert a l’editor.`,
      actions: [{ type: 'upsert_doc', title: docTitle, content: '' }],
    };
  }

  if (params.actionType === 'organize_board') {
    const actions: GelatinAiAction[] = [];
    const todoTasks = proj.tasks.filter((t) => t.column === 'todo');
    const doingTasks = proj.tasks.filter((t) => t.column === 'doing');

    if (todoTasks.length > 0) {
      actions.push({
        type: 'set_task_column',
        taskTitleMatch: todoTasks[0].title,
        column: 'doing',
      });
    }
    if (doingTasks.length >= 2) {
      actions.push({
        type: 'set_task_column',
        taskTitleMatch: doingTasks[0].title,
        column: 'done',
      });
    }
    actions.push({
      type: 'add_log',
      text: `Tauler ordenat (${todoTasks.length} pendents, ${doingTasks.length} en curs).`,
    });

    return {
      reply: 'Tauler endreçat mantenint les teves pròpies targetes.',
      actions,
    };
  }

  if (params.actionType === 'summarize_version') {
    const doneCount = proj.tasks.filter((t) => t.column === 'done').length;
    const totalCount = proj.tasks.length;
    const message = hint
      ? `${hint.slice(0, 62)} (${doneCount}/${totalCount})`
      : `Punt desat (${doneCount}/${totalCount} fites, ${proj.docs.length} docs)`;

    return {
      reply: 'Instantània desada a l’historial de versions.',
      actions: [
        { type: 'create_version', message },
        { type: 'add_log', text: `Versió desada: ${message}` },
      ],
    };
  }

  // Natural Language Command Parser (zero pre-baked prose)
  const lower = hint.toLowerCase();
  if (!lower) {
    return runGelatinNaturalAction({
      ...params,
      actionType: 'organize_board',
    });
  }

  const actions: GelatinAiAction[] = [];
  const feedbackParts: string[] = [];

  if (/(alta|urgent|crític|critic|prioritari)/.test(lower)) {
    actions.push({ type: 'update_meta', priority: 'high' });
    feedbackParts.push('prioritat Alta');
  } else if (/(baixa|tranquil|sense pressa)/.test(lower)) {
    actions.push({ type: 'update_meta', priority: 'low' });
    feedbackParts.push('prioritat Baixa');
  }

  if (/(pausa|aturar|aparcat)/.test(lower)) {
    actions.push({ type: 'update_meta', status: 'paused' });
    feedbackParts.push('En pausa');
  } else if (/(acabat|completat|finalitzat)/.test(lower)) {
    actions.push({ type: 'update_meta', status: 'completed' });
    feedbackParts.push('Completat');
  }

  if (/(completa|acaba|\bfeta?\b|\bcompletada?\b|marca.*fet|passa.*fet|mou.*fet)/.test(lower)) {
    const candidate =
      proj.tasks.find((t) => lower.includes(t.title.toLowerCase())) ??
      proj.tasks.find((t) => t.column !== 'done');
    if (candidate) {
      actions.push({
        type: 'set_task_column',
        taskTitleMatch: candidate.title,
        column: 'done',
      });
      feedbackParts.push(`«${candidate.title}» a Fet`);
    }
  } else if (/(comença|inicia|\ben curs\b|mou.*curs|passa.*curs|treballa)/.test(lower)) {
    const candidate =
      proj.tasks.find((t) => lower.includes(t.title.toLowerCase())) ??
      proj.tasks.find((t) => t.column === 'todo');
    if (candidate) {
      actions.push({
        type: 'set_task_column',
        taskTitleMatch: candidate.title,
        column: 'doing',
      });
      feedbackParts.push(`«${candidate.title}» a En curs`);
    }
  }

  if (hint.includes(':') || /(tasca|tasques|fita|fites|crea|afegeix|genera|posa)/.test(lower)) {
    const explicit = extractNaturalTaskPhrases(hint);
    if (explicit.length > 0) {
      actions.push({ type: 'add_tasks', tasks: explicit, column: 'todo' });
      feedbackParts.push(`${explicit.length} fites afegides`);
    }
  }

  if (/(doc|document|full en blanc|nota)/.test(lower)) {
    const docNum = proj.docs.length + 1;
    const docTitle = `Document ${docNum}`;
    actions.push({ type: 'upsert_doc', title: docTitle, content: '' });
    feedbackParts.push(`document en blanc «${docTitle}» creat`);
  }

  if (/(versió|versio|snapshot|instantània|desa)/.test(lower)) {
    actions.push({
      type: 'create_version',
      message: hint.slice(0, 65),
    });
    feedbackParts.push('versió desada');
  }

  if (actions.length === 0) {
    actions.push({
      type: 'add_tasks',
      tasks: [hint.charAt(0).toUpperCase() + hint.slice(1)],
      column: 'todo',
    });
    feedbackParts.push(`afegida «${hint}»`);
  }

  return {
    reply: `Fet en llenguatge natural: ${feedbackParts.join(', ')}.`,
    actions,
  };
}
