import { packs } from '../../../content/packs';
import { buildFeed } from '../feed';
import type { Card, Pack } from '../types';

const card = (id: string, topic: string): Card => ({ id, topic, type: 'fact', level: 1, hook: id, body: 'b' });

const pack = (cards: Card[], every = 2): Pack => ({
  manifest: {
    id: 't',
    name: 'Test',
    topics: [
      { id: 'second', title: 'Second', order: 2 },
      { id: 'first', title: 'First', order: 1 },
    ],
    sprinkleTopics: [{ id: 'fun', title: 'Fun' }],
    sprinkleEvery: every,
    cardFiles: [],
  },
  cards,
});

describe('buildFeed', () => {
  it('walks topics in path order and keeps file order inside a topic', () => {
    const feed = buildFeed(pack([card('b1', 'second'), card('a1', 'first'), card('a2', 'first')], 99));
    expect(feed.map((c) => c.id)).toEqual(['a1', 'a2', 'b1']);
  });

  it('slips a sprinkle card in after every N path cards, leftovers at the end', () => {
    const cards = [
      card('f1', 'fun'),
      card('a1', 'first'),
      card('a2', 'first'),
      card('a3', 'first'),
      card('f2', 'fun'),
      card('f3', 'fun'),
    ];
    expect(buildFeed(pack(cards)).map((c) => c.id)).toEqual(['a1', 'a2', 'f1', 'a3', 'f2', 'f3']);
  });

  it('includes every card of the shipped packs exactly once', () => {
    for (const p of packs) {
      const ids = buildFeed(p).map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBe(p.cards.length);
    }
  });
});
