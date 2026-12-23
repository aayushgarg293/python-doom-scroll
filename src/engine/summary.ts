import { buildFeed } from './feed';
import { bestRound, mistakeCards, type RoundRecord } from './mock';
import { stats, type PackProgress } from './progress';
import type { Pack } from './types';

/** What the pack picker shows on a pack's poster. */
export interface PackSummary {
  /** Cards in the feed, and topics on the path that have cards. */
  total: number;
  topics: number;
  seen: number;
  /** 1-based place of the card to resume on; 0 if the pack hasn't been opened. */
  resumeAt: number;
  answered: number;
  correct: number;
  /** The best mock round so far, if the pack has rounds and one was played. */
  bestRound?: RoundRecord;
  /** Cards answered wrong and not yet put right. */
  mistakes: number;
}

export function summarize(pack: Pack, progress: PackProgress, rounds: RoundRecord[] = []): PackSummary {
  const feed = buildFeed(pack);
  const pathTopics = new Set(pack.manifest.topics.map((t) => t.id));
  const topics = new Set(pack.cards.filter((c) => pathTopics.has(c.topic)).map((c) => c.topic)).size;
  const counts = stats(progress);
  const resume = progress.currentCardId === undefined ? -1 : feed.findIndex((c) => c.id === progress.currentCardId);
  // Progress for cards that left the pack doesn't count.
  const inPack = new Set(pack.cards.map((c) => c.id));
  const seen = Object.entries(progress.cards).filter(([id, p]) => p.seen && inPack.has(id)).length;
  return {
    total: feed.length,
    topics,
    seen,
    resumeAt: resume + 1,
    answered: counts.answered,
    correct: counts.correct,
    bestRound: bestRound(rounds),
    mistakes: mistakeCards(pack, progress).length,
  };
}

/** The pack's poster colours: its own, else its first topic's, else the fallback. */
export function packColors(pack: Pack, fallback: string[]): string[] {
  const own = pack.manifest.colors;
  if (own?.length) return own;
  const first = [...pack.manifest.topics].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0];
  return first?.colors?.length ? first.colors : fallback;
}
