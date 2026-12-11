import { packs } from '../../../content/packs';
import { assignColors, buildFeed, cardMood } from '../feed';
import type { Card, Pack } from '../types';

const card = (id: string, topic: string): Card => ({ id, topic, type: 'fact', level: 1, hook: id, body: 'b' });

const pack = (cards: Card[], every = 2): Pack => ({
  manifest: {
    id: 't',
    name: 'Test',
    topics: [
      { id: 'second', title: 'Second', order: 2 },
      { id: 'first', title: 'First', order: 1, colors: ['red', 'blue', 'green'] },
    ],
    sprinkleTopics: [
      { id: 'fun', title: 'Fun', colors: ['x'], mood: 'zine' },
      { id: 'more', title: 'More' },
    ],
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

  it('lets sprinkle topics take turns', () => {
    const cards = [
      card('f1', 'fun'),
      card('f2', 'fun'),
      card('m1', 'more'),
      card('a1', 'first'),
      card('a2', 'first'),
      card('a3', 'first'),
      card('a4', 'first'),
    ];
    expect(buildFeed(pack(cards)).map((c) => c.id)).toEqual(['a1', 'a2', 'f1', 'a3', 'a4', 'm1', 'f2']);
  });

  it('includes every card of the shipped packs exactly once', () => {
    for (const p of packs) {
      const ids = buildFeed(p).map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBe(p.cards.length);
    }
  });
});

describe('assignColors', () => {
  it('rotates through a topic\'s colours and never repeats a colour twice in a row', () => {
    const p = pack([card('a1', 'first'), card('a2', 'first'), card('a3', 'first'), card('a4', 'first'), card('f1', 'fun'), card('a5', 'first')], 99);
    const feed = buildFeed(p);
    const colors = assignColors(feed, p, ['grey']);
    expect(feed.map((c) => colors.get(c.id))).toEqual(['red', 'blue', 'green', 'red', 'blue', 'x']);
    const order = feed.map((c) => colors.get(c.id));
    order.forEach((c, i) => i > 0 && expect(c).not.toBe(order[i - 1]));
  });

  it('skips a colour that would match the card before', () => {
    const p = pack([card('a1', 'first'), card('f1', 'fun'), card('a2', 'first')], 1);
    p.manifest.sprinkleTopics![0]!.colors = ['blue'];
    const feed = buildFeed(p);
    const colors = assignColors(feed, p, ['grey']);
    expect(feed.map((c) => colors.get(c.id))).toEqual(['red', 'blue', 'green']);
  });

  it('gives every card of the shipped packs a colour', () => {
    for (const p of packs) {
      const feed = buildFeed(p);
      expect(assignColors(feed, p, ['grey']).size).toBe(feed.length);
    }
  });
});

describe('cardMood', () => {
  it('uses the card\'s own mood, else its topic\'s', () => {
    const p = pack([], 2);
    expect(cardMood(card('f1', 'fun'), p)).toBe('zine');
    expect(cardMood({ ...card('f2', 'fun'), mood: 'arcade' }, p)).toBe('arcade');
    expect(cardMood(card('a1', 'first'), p)).toBeUndefined();
  });
});
