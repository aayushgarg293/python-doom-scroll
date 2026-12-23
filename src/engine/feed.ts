import type { Card, Mood, Pack, Topic } from './types';

const DEFAULT_SPRINKLE_EVERY = 4;

/**
 * v0 feed: walk the pack's topic path in order (cards keep their file order
 * inside a topic), and slip one sprinkle card (history, fun facts) in after
 * every `sprinkleEvery` path cards. Sprinkle topics take turns, so history
 * and fun facts alternate. Leftover sprinkles go at the end. A sprinkle due in
 * the middle of a series waits until the series' last part.
 * The order is deterministic, so "resume where you left off" is stable.
 */
export function buildFeed(pack: Pack): Card[] {
  const { manifest, cards } = pack;
  const pathTopics = [...manifest.topics].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const path: Card[] = [];
  for (const topic of pathTopics) {
    for (const card of cards) {
      if (card.topic === topic.id) path.push(card);
    }
  }
  const sprinkles = roundRobin((manifest.sprinkleTopics ?? []).map((t) => cards.filter((c) => c.topic === t.id)));

  const every = Math.max(1, manifest.sprinkleEvery ?? DEFAULT_SPRINKLE_EVERY);
  const feed: Card[] = [];
  let next = 0;
  let due = false;
  path.forEach((card, i) => {
    feed.push(card);
    if ((i + 1) % every === 0) due = true;
    const midSeries = card.series !== undefined && path[i + 1]?.series === card.series;
    const sprinkle = sprinkles[next];
    if (due && sprinkle && !midSeries) {
      feed.push(sprinkle);
      next += 1;
      due = false;
    }
  });
  feed.push(...sprinkles.slice(next));
  return feed;
}

/** [[a1, a2], [b1]] → [a1, b1, a2] */
function roundRobin<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const longest = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < longest; i++) {
    for (const list of lists) {
      const item = list[i];
      if (item !== undefined) out.push(item);
    }
  }
  return out;
}

function allTopics(pack: Pack): Topic[] {
  return [...pack.manifest.topics, ...(pack.manifest.sprinkleTopics ?? [])];
}

export interface SeriesPlace {
  title: string;
  /** 1-based part number, and how many parts the series has. */
  part: number;
  of: number;
}

/** Each series card's place in its series ("Guess the number, part 2 of 5"), by card id. */
export function seriesPlaces(pack: Pack): Map<string, SeriesPlace> {
  const titles = new Map((pack.manifest.series ?? []).map((s) => [s.id, s.title]));
  const parts = new Map<string, Card[]>();
  for (const card of pack.cards) {
    if (card.series === undefined) continue;
    parts.set(card.series, [...(parts.get(card.series) ?? []), card]);
  }
  const places = new Map<string, SeriesPlace>();
  for (const [id, cards] of parts) {
    cards.forEach((card, i) => places.set(card.id, { title: titles.get(id) ?? id, part: i + 1, of: cards.length }));
  }
  return places;
}

/** Topic titles by id, for path topics and sprinkle topics alike. */
export function topicTitles(pack: Pack): Map<string, string> {
  return new Map(allTopics(pack).map((t) => [t.id, t.title]));
}

/**
 * Each card's colour: cards in a topic take turns through the topic's colours,
 * skipping a colour when it would repeat the card just before, so no two cards
 * in a row look the same.
 */
export function assignColors(feed: Card[], pack: Pack, fallback: string[]): Map<string, string> {
  const topics = new Map(allTopics(pack).map((t) => [t.id, t]));
  const turn = new Map<string, number>();
  const colors = new Map<string, string>();
  let previous: string | undefined;
  for (const card of feed) {
    const palette = topics.get(card.topic)?.colors?.length ? topics.get(card.topic)!.colors! : fallback;
    let k = turn.get(card.topic) ?? 0;
    let color = palette[k % palette.length]!;
    if (color === previous && palette.length > 1) {
      k += 1;
      color = palette[k % palette.length]!;
    }
    turn.set(card.topic, k + 1);
    colors.set(card.id, color);
    previous = color;
  }
  return colors;
}

/** The mood a card wears: its own, else its topic's, else none (the home look). */
export function cardMood(card: Card, pack: Pack): Mood | undefined {
  return card.mood ?? allTopics(pack).find((t) => t.id === card.topic)?.mood;
}
