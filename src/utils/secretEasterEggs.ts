export const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

export function advanceKonamiBuffer(buffer: string[], key: string): {
  nextBuffer: string[];
  triggered: boolean;
} {
  const normalized = key.length === 1 ? key.toLowerCase() : key;
  const next = [...buffer, normalized].slice(-KONAMI_SEQUENCE.length);
  const triggered =
    next.length === KONAMI_SEQUENCE.length &&
    KONAMI_SEQUENCE.every((expected, idx) => next[idx] === expected);
  return {
    nextBuffer: triggered ? [] : next,
    triggered,
  };
}

export function getSecretTitleWhisper(rawTitle: string): string | null {
  const clean = rawTitle.trim().toLowerCase();
  if (!clean) return null;
  if (clean.includes('gelatina')) {
    return 'Projecte aprovat pel Sindicat Internacional de Postres Transparents.';
  }
  if (clean === '42' || /\b42\b/.test(clean)) {
    return 'La resposta definitiva a la vida, l’univers i aquest sprint.';
  }
  if (clean.includes('patata')) {
    return 'Una patata ben documentada supera qualsevol reunió de dilluns.';
  }
  if (clean.includes('dilluns')) {
    return 'Alerta: projecte d’alt risc emocional detectat.';
  }
  if (clean.includes('cafè') || clean.includes('cafe')) {
    return 'Combustible oficial del projecte verificat.';
  }
  return null;
}
