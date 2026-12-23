import { answerOf } from './answer';
import { buildFeed } from './feed';
import type { PackProgress } from './progress';
import type { Card, CardType, MockSettings, Pack } from './types';

/**
 * A mock round: a few cards in a row against a clock, scored at the end, like
 * a short interview round. A pack switches it on with `"mock"` in its pack.json.
 */

/** The kinds of card a round can hold: ones you answer. */
export const ROUND_TYPES: ReadonlySet<CardType> = new Set<CardType>(['predict', 'quiz', 'truefalse', 'bug', 'order', 'trace', 'pick']);

/** Cards from one topic in a round, unless the reachable topics run short. */
const PER_TOPIC = 2;

/** Wrong answers a pack needs before its poster offers a mistakes round. */
export const MISTAKES_MIN = 3;

/** Cards in one mistakes round. */
export const MISTAKES_MAX = 10;

/** Rounds kept on the phone per pack. */
export const ROUNDS_KEPT = 10;

/** One finished round, as kept on the phone. */
export interface RoundRecord {
  /** When it ended (ms since 1970). */
  at: number;
  correct: number;
  total: number;
  /** Time used, in whole seconds. */
  seconds: number;
}

/** A card can be in a round: you answer it, and it stands on its own. */
export function roundable(card: Card): boolean {
  return ROUND_TYPES.has(card.type) && !card.series && !(card.tags?.includes('try-it') ?? false);
}

/**
 * The path topics the reader has reached: every topic up to the furthest one
 * holding a card they've seen (at least the first). If those hold fewer than
 * `count` round cards, the next topics join until there are enough.
 */
export function reachedTopics(pack: Pack, progress: PackProgress, count: number): Set<string> {
  const path = [...pack.manifest.topics].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((t) => t.id);
  const place = new Map(path.map((id, i) => [id, i]));
  let furthest = 0;
  for (const card of pack.cards) {
    const i = place.get(card.topic);
    if (i !== undefined && progress.cards[card.id]?.seen) furthest = Math.max(furthest, i);
  }
  const perTopic = new Map<string, number>();
  for (const card of pack.cards) if (roundable(card)) perTopic.set(card.topic, (perTopic.get(card.topic) ?? 0) + 1);
  const reached = new Set<string>();
  let available = 0;
  path.forEach((id, i) => {
    if (i <= furthest || available < count) {
      reached.add(id);
      available += perTopic.get(id) ?? 0;
    }
  });
  return reached;
}

/**
 * Draws a round: `count` cards from the reached topics, cards never answered
 * or answered wrong first, at most two from a topic, then easiest first.
 * `random` returns a number in [0, 1), like Math.random (tests pass their own).
 */
export function drawRound(pack: Pack, progress: PackProgress, count: number, random: () => number = Math.random): Card[] {
  const topics = reachedTopics(pack, progress, count);
  const feedPlace = new Map(buildFeed(pack).map((c, i) => [c.id, i]));
  const shuffled = pack.cards
    .filter((c) => roundable(c) && topics.has(c.topic))
    .map((card) => ({ card, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.card);
  const needsWork = (c: Card) => progress.cards[c.id]?.correct !== true && progress.cards[c.id]?.fixedAt === undefined;
  const ordered = [...shuffled.filter(needsWork), ...shuffled.filter((c) => !needsWork(c))];

  const picked: Card[] = [];
  const fromTopic = new Map<string, number>();
  for (const card of ordered) {
    if (picked.length >= count) break;
    if ((fromTopic.get(card.topic) ?? 0) >= PER_TOPIC) continue;
    picked.push(card);
    fromTopic.set(card.topic, (fromTopic.get(card.topic) ?? 0) + 1);
  }
  // Too few topics reached for two a topic: fill up from what's left.
  for (const card of ordered) {
    if (picked.length >= count) break;
    if (!picked.includes(card)) picked.push(card);
  }
  return picked.sort((a, b) => a.level - b.level || (feedPlace.get(a.id) ?? 0) - (feedPlace.get(b.id) ?? 0));
}

/**
 * The cards answered wrong and not yet put right, oldest mistake first: what
 * a mistakes round asks. Series parts count too, since a mistake is a mistake.
 */
export function mistakeCards(pack: Pack, progress: PackProgress): Card[] {
  const feedPlace = new Map(buildFeed(pack).map((c, i) => [c.id, i]));
  const at = (c: Card) => progress.cards[c.id]?.answeredAt ?? 0;
  return pack.cards
    .filter((c) => ROUND_TYPES.has(c.type) && progress.cards[c.id]?.correct === false && progress.cards[c.id]?.fixedAt === undefined)
    .sort((a, b) => at(a) - at(b) || (feedPlace.get(a.id) ?? 0) - (feedPlace.get(b.id) ?? 0));
}

export type RoundResult = 'right' | 'wrong' | 'skipped';

/** How each card in the round went, given the answers by card id. */
export function roundResults(cards: Card[], answers: Record<string, string>): RoundResult[] {
  return cards.map((c) => (answers[c.id] === undefined ? 'skipped' : answers[c.id] === answerOf(c) ? 'right' : 'wrong'));
}

/** The time left as the header shows it, changing once a minute. */
export function clockText(msLeft: number): string {
  const minutes = Math.max(1, Math.ceil(msLeft / 60000));
  return `${minutes} min left`;
}

/** Time used, as the score page shows it: "6 min 12 s", "45 s". */
export function durationText(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return m ? `${m} min ${s % 60} s` : `${s} s`;
}

/** Adds a finished round, keeping the latest few. */
export function addRound(rounds: RoundRecord[], round: RoundRecord): RoundRecord[] {
  return [...rounds, round].slice(-ROUNDS_KEPT);
}

/** The best round: the most right for its size, then the quickest. */
export function bestRound(rounds: RoundRecord[]): RoundRecord | undefined {
  let best: RoundRecord | undefined;
  for (const r of rounds) {
    if (!best) {
      best = r;
      continue;
    }
    const share = r.correct / r.total;
    const bestShare = best.correct / best.total;
    if (share > bestShare || (share === bestShare && r.seconds < best.seconds)) best = r;
  }
  return best;
}

/** Accepts stored JSON from any older or broken save without crashing. */
export function parseRounds(raw: string | null): RoundRecord[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(isRound).slice(-ROUNDS_KEPT);
  } catch {
    return [];
  }
}

function isRound(value: unknown): value is RoundRecord {
  const r = value as RoundRecord | undefined;
  return (
    !!r &&
    typeof r.at === 'number' &&
    typeof r.total === 'number' &&
    r.total > 0 &&
    typeof r.correct === 'number' &&
    r.correct >= 0 &&
    r.correct <= r.total &&
    typeof r.seconds === 'number'
  );
}

/** Where a pack's finished rounds live on the phone. */
export const roundsKey = (packId: string) => `rounds/v1/${packId}`;

/** A pack's round settings, if it has switched rounds on. */
export function mockSettings(pack: Pack): MockSettings | undefined {
  const m = pack.manifest.mock;
  return m && m.cards > 0 && m.minutes > 0 ? m : undefined;
}
