import type { Card, Pack, Topic } from './types';

const DEFAULT_SPRINKLE_EVERY = 4;

/**
 * v0 feed: walk the pack's topic path in order (cards keep their file order
 * inside a topic), and slip one sprinkle card (history, fun facts) in after
 * every `sprinkleEvery` path cards. Leftover sprinkles go at the end.
 * The order is deterministic, so "resume where you left off" is stable.
 */
export function buildFeed(pack: Pack): Card[] {
  const { manifest, cards } = pack;
  const pathTopics = [...manifest.topics].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const sprinkleIds = new Set((manifest.sprinkleTopics ?? []).map((t) => t.id));

  const path: Card[] = [];
  for (const topic of pathTopics) {
    for (const card of cards) {
      if (card.topic === topic.id) path.push(card);
    }
  }
  const sprinkles = cards.filter((c) => sprinkleIds.has(c.topic));

  const every = Math.max(1, manifest.sprinkleEvery ?? DEFAULT_SPRINKLE_EVERY);
  const feed: Card[] = [];
  let next = 0;
  path.forEach((card, i) => {
    feed.push(card);
    const sprinkle = sprinkles[next];
    if ((i + 1) % every === 0 && sprinkle) {
      feed.push(sprinkle);
      next += 1;
    }
  });
  feed.push(...sprinkles.slice(next));
  return feed;
}

/** Topic titles by id, for path topics and sprinkle topics alike. */
export function topicTitles(pack: Pack): Map<string, string> {
  const all: Topic[] = [...pack.manifest.topics, ...(pack.manifest.sprinkleTopics ?? [])];
  return new Map(all.map((t) => [t.id, t.title]));
}
