import { answerOf } from './answer';
import type { Card } from './types';

/** What we remember about one card, keyed by its stable id. */
export interface CardProgress {
  seen: boolean;
  /** The reply on the first try: the option picked, or a bug card's tapped line number. */
  chosen?: string;
  correct?: boolean;
  answeredAt?: number;
  /** When a wrong first answer was put right in a round; the card then leaves the mistakes list. */
  fixedAt?: number;
}

export interface PackProgress {
  version: 1;
  cards: Record<string, CardProgress>;
  /** The card on screen when the app was last used, to resume there. */
  currentCardId?: string;
  /** Days in a row the feed was opened. */
  streak?: Streak;
}

export interface Streak {
  days: number;
  /** The last day counted, as a local YYYY-MM-DD date. */
  lastDay: string;
}

/** A date as a local YYYY-MM-DD day, so the streak follows the phone's own midnight. */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function previousDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return dayKey(new Date(y, m - 1, d - 1));
}

/** Counts today towards the streak: same day changes nothing, the next day adds one, a gap starts over. */
export function touchStreak(progress: PackProgress, today: string): PackProgress {
  const streak = progress.streak;
  if (streak?.lastDay === today) return progress;
  const days = streak && streak.lastDay === previousDay(today) ? streak.days + 1 : 1;
  return { ...progress, streak: { days, lastDay: today } };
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
      [card.id]: { ...current, seen: true, chosen, correct: chosen === answerOf(card), answeredAt: now },
    },
  };
}

/**
 * An answer given in a round: recorded like any first answer, and if the card
 * was answered wrong before and is right now, marked as fixed. The first
 * answer stays as it was.
 */
export function recordRoundAnswer(progress: PackProgress, card: Card, chosen: string, now = Date.now()): PackProgress {
  const after = recordAnswer(progress, card, chosen, now);
  const current = after.cards[card.id];
  if (after !== progress || !current || current.correct !== false || current.fixedAt !== undefined) return after;
  if (chosen !== answerOf(card)) return after;
  return { ...after, cards: { ...after.cards, [card.id]: { ...current, fixedAt: now } } };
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
        streak: isStreak(data.streak) ? data.streak : undefined,
      };
    }
  } catch {
    // fall through to a fresh start
  }
  return emptyProgress();
}

function isStreak(value: unknown): value is Streak {
  const s = value as Streak | undefined;
  return !!s && typeof s.days === 'number' && s.days > 0 && typeof s.lastDay === 'string';
}
