import type { Card } from './types';

/** What we remember about one card, keyed by its stable id. */
export interface CardProgress {
  seen: boolean;
  /** The option picked on the first try (predict and quiz cards). */
  chosen?: string;
  correct?: boolean;
  answeredAt?: number;
}

export interface PackProgress {
  version: 1;
  cards: Record<string, CardProgress>;
  /** The card on screen when the app was last used, to resume there. */
  currentCardId?: string;
}

export const emptyProgress = (): PackProgress => ({ version: 1, cards: {} });

export function markSeen(progress: PackProgress, cardId: string): PackProgress {
  const current = progress.cards[cardId];
  if (current?.seen && progress.currentCardId === cardId) return progress;
  return {
    ...progress,
    currentCardId: cardId,
    cards: { ...progress.cards, [cardId]: { ...current, seen: true } },
  };
}

/** Records the first answer only; later taps on an answered card change nothing. */
export function recordAnswer(progress: PackProgress, card: Card, chosen: string, now = Date.now()): PackProgress {
  const current = progress.cards[card.id];
  if (current?.chosen !== undefined) return progress;
  return {
    ...progress,
    cards: {
      ...progress.cards,
      [card.id]: { ...current, seen: true, chosen, correct: chosen === card.answer, answeredAt: now },
    },
  };
}

export interface ProgressStats {
  seen: number;
  answered: number;
  correct: number;
}

export function stats(progress: PackProgress): ProgressStats {
  let seen = 0;
  let answered = 0;
  let correct = 0;
  for (const p of Object.values(progress.cards)) {
    if (p.seen) seen += 1;
    if (p.chosen !== undefined) answered += 1;
    if (p.correct) correct += 1;
  }
  return { seen, answered, correct };
}

/** Accepts stored JSON from any older or broken save without crashing. */
export function parseProgress(raw: string | null): PackProgress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as Partial<PackProgress>;
    if (data && data.version === 1 && data.cards && typeof data.cards === 'object') {
      return {
        version: 1,
        cards: data.cards,
        currentCardId: typeof data.currentCardId === 'string' ? data.currentCardId : undefined,
      };
    }
  } catch {
    // fall through to a fresh start
  }
  return emptyProgress();
}
