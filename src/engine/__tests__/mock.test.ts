import { packs } from '../../../content/packs';
import {
  addRound,
  bestRound,
  clockText,
  drawRound,
  durationText,
  mistakeCards,
  mockSettings,
  parseRounds,
  reachedTopics,
  roundable,
  roundResults,
  ROUNDS_KEPT,
  type RoundRecord,
} from '../mock';
import { emptyProgress, recordRoundAnswer, type PackProgress } from '../progress';
import type { Card, Pack } from '../types';

const quiz = (id: string, topic: string, level = 1, extra: Partial<Card> = {}): Card => ({
  id,
  type: 'quiz',
  topic,
  level,
  hook: id,
  options: ['a', 'b'],
  answer: 'a',
  explanation: 'e',
  ...extra,
});

const pack = (cards: Card[]): Pack => ({
  manifest: {
    id: 'p',
    name: 'Pack',
    topics: [
      { id: 'one', title: 'One', order: 1 },
      { id: 'two', title: 'Two', order: 2 },
      { id: 'three', title: 'Three', order: 3 },
    ],
    mock: { cards: 4, minutes: 5 },
    cardFiles: [],
  },
  cards,
});

/** A steady stand-in for Math.random, so draws repeat. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const seenAll = (ids: string[], extra: PackProgress['cards'] = {}): PackProgress => ({
  version: 1,
  cards: { ...Object.fromEntries(ids.map((id) => [id, { seen: true }])), ...extra },
});

const many = [
  ...['1a', '1b', '1c', '1d'].map((id) => quiz(id, 'one', 1)),
  ...['2a', '2b', '2c', '2d'].map((id) => quiz(id, 'two', 2)),
  ...['3a', '3b', '3c', '3d'].map((id) => quiz(id, 'three', 3)),
];

describe('which cards a round can hold', () => {
  it('takes only cards you answer that stand on their own', () => {
    expect(roundable(quiz('q', 'one'))).toBe(true);
    expect(roundable({ id: 'f', type: 'fact', topic: 'one', level: 1, hook: 'f', body: 'b' })).toBe(false);
    expect(roundable({ id: 's', type: 'syntax', topic: 'one', level: 1, hook: 's', code: 'x', body: 'b' })).toBe(false);
    expect(roundable(quiz('part', 'one', 1, { series: 'game' }))).toBe(false);
    expect(roundable(quiz('try', 'one', 1, { tags: ['try-it'] }))).toBe(false);
  });
});

describe('the topics a round draws from', () => {
  it('reaches up to the furthest topic with a seen card', () => {
    expect([...reachedTopics(pack(many), seenAll(['1a', '2b']), 4)]).toEqual(['one', 'two']);
  });

  it('takes the next topics when the reached ones hold too few cards', () => {
    expect([...reachedTopics(pack(many), emptyProgress(), 4)]).toEqual(['one']);
    expect([...reachedTopics(pack(many), emptyProgress(), 6)]).toEqual(['one', 'two']);
  });
});

describe('drawing a round', () => {
  it('draws the asked number of cards, never twice the same', () => {
    const round = drawRound(pack(many), seenAll(['3a']), 4, seeded(1));
    expect(round).toHaveLength(4);
    expect(new Set(round.map((c) => c.id)).size).toBe(4);
  });

  it('takes at most two cards from a topic while there are enough topics', () => {
    for (let seed = 1; seed < 30; seed++) {
      const round = drawRound(pack(many), seenAll(['3a']), 6, seeded(seed));
      const perTopic = new Map<string, number>();
      for (const c of round) perTopic.set(c.topic, (perTopic.get(c.topic) ?? 0) + 1);
      expect(Math.max(...perTopic.values())).toBeLessThanOrEqual(2);
    }
  });

  it('fills up from one topic when only one is reached', () => {
    const round = drawRound(pack(many), emptyProgress(), 4, seeded(3));
    expect(round.map((c) => c.topic)).toEqual(['one', 'one', 'one', 'one']);
  });

  it('puts unanswered and wrong cards before ones answered right', () => {
    const right = { seen: true, chosen: 'a', correct: true };
    const progress = seenAll(['2a'], {
      '1a': right,
      '1b': right,
      '1c': { seen: true, chosen: 'b', correct: false },
      '2a': right,
      '2b': right,
    });
    for (let seed = 1; seed < 30; seed++) {
      const ids = drawRound(pack(many), progress, 4, seeded(seed)).map((c) => c.id).sort();
      expect(ids).toEqual(['1c', '1d', '2c', '2d']);
    }
  });

  it('runs easiest first', () => {
    const round = drawRound(pack(many), seenAll(['3a']), 6, seeded(7));
    const levels = round.map((c) => c.level);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
  });

  it('is short only when the pack runs out', () => {
    expect(drawRound(pack(many.slice(0, 3)), emptyProgress(), 6, seeded(1))).toHaveLength(3);
    expect(drawRound(pack([]), emptyProgress(), 6, seeded(1))).toEqual([]);
  });
});

describe('scoring a round', () => {
  it('marks each card right, wrong or skipped', () => {
    const cards = [quiz('a', 'one'), quiz('b', 'one'), quiz('c', 'one')];
    expect(roundResults(cards, { a: 'a', b: 'b' })).toEqual(['right', 'wrong', 'skipped']);
  });

  it('shows the time left in whole minutes, rounding up', () => {
    expect(clockText(10 * 60000)).toBe('10 min left');
    expect(clockText(9 * 60000 + 1)).toBe('10 min left');
    expect(clockText(59000)).toBe('1 min left');
    expect(clockText(0)).toBe('1 min left');
  });

  it('writes the time used plainly', () => {
    expect(durationText(372)).toBe('6 min 12 s');
    expect(durationText(45)).toBe('45 s');
    expect(durationText(600)).toBe('10 min 0 s');
  });
});

describe('rounds kept on the phone', () => {
  const round = (correct: number, seconds: number, at = 1): RoundRecord => ({ at, correct, total: 6, seconds });

  it('keeps only the latest few', () => {
    let rounds: RoundRecord[] = [];
    for (let i = 0; i < ROUNDS_KEPT + 3; i++) rounds = addRound(rounds, round(i % 6, 100, i));
    expect(rounds).toHaveLength(ROUNDS_KEPT);
    expect(rounds[rounds.length - 1]!.at).toBe(ROUNDS_KEPT + 2);
  });

  it('picks the best score, then the quickest', () => {
    expect(bestRound([])).toBeUndefined();
    expect(bestRound([round(3, 100), round(5, 400), round(5, 300), round(4, 50)])).toEqual(round(5, 300));
    expect(bestRound([{ at: 1, correct: 4, total: 8, seconds: 10 }, { at: 2, correct: 3, total: 4, seconds: 90 }])!.at).toBe(2);
  });

  it('survives a broken or odd save', () => {
    expect(parseRounds(null)).toEqual([]);
    expect(parseRounds('not json')).toEqual([]);
    expect(parseRounds('{"a": 1}')).toEqual([]);
    expect(parseRounds(JSON.stringify([round(2, 50), { at: 1, correct: 9, total: 6, seconds: 1 }, null, 'x']))).toEqual([round(2, 50)]);
  });
});

describe('packs with rounds', () => {
  it('switch them on only with settings that make sense', () => {
    expect(mockSettings(pack([]))).toEqual({ cards: 4, minutes: 5 });
    expect(mockSettings({ ...pack([]), manifest: { ...pack([]).manifest, mock: undefined } })).toBeUndefined();
  });

  it('have enough cards in their first topics for a whole round', () => {
    for (const p of packs) {
      const settings = mockSettings(p);
      if (!settings) continue;
      expect(drawRound(p, emptyProgress(), settings.cards, seeded(5))).toHaveLength(settings.cards);
    }
  });
});

describe('mistakes', () => {
  const wrong = (at: number) => ({ seen: true, chosen: 'b', correct: false, answeredAt: at });

  it('lists cards answered wrong and not yet fixed, oldest mistake first', () => {
    const progress = seenAll([], {
      '2a': wrong(30),
      '1a': wrong(20),
      '1b': { seen: true, chosen: 'a', correct: true, answeredAt: 10 },
      '3a': { ...wrong(5), fixedAt: 40 },
      '3b': wrong(25),
    });
    expect(mistakeCards(pack(many), progress).map((c) => c.id)).toEqual(['1a', '3b', '2a']);
  });

  it('counts series parts too, but not cards you only read', () => {
    const cards = [quiz('part', 'one', 1, { series: 'game' }), { id: 'f', type: 'fact', topic: 'one', level: 1, hook: 'f', body: 'b' } as Card];
    const progress = seenAll([], { part: wrong(1), f: wrong(2) });
    expect(mistakeCards(pack(cards), progress).map((c) => c.id)).toEqual(['part']);
  });

  it('are fixed by a right answer in a round, keeping the first answer', () => {
    const card = quiz('1a', 'one');
    const before = seenAll([], { '1a': wrong(5) });
    const missed = recordRoundAnswer(before, card, 'b', 50);
    expect(missed.cards['1a']!.fixedAt).toBeUndefined();
    const fixed = recordRoundAnswer(before, card, 'a', 60);
    expect(fixed.cards['1a']).toEqual({ ...wrong(5), fixedAt: 60 });
    expect(mistakeCards(pack(many), fixed)).toEqual([]);
    // Fixed once, it stays fixed.
    expect(recordRoundAnswer(fixed, card, 'a', 90)).toBe(fixed);
  });

  it('record a first answer like the feed does when the card is new', () => {
    const card = quiz('1a', 'one');
    expect(recordRoundAnswer(emptyProgress(), card, 'b', 7).cards['1a']).toEqual(wrong(7));
    expect(recordRoundAnswer(emptyProgress(), card, 'a', 7).cards['1a']!.correct).toBe(true);
  });

  it('drop out of the mock round once fixed', () => {
    const progress = seenAll(['1a'], { '1a': { ...wrong(1), fixedAt: 2 }, '1b': wrong(3) });
    for (let seed = 1; seed < 20; seed++) {
      const ids = drawRound(pack(many.slice(0, 4)), progress, 3, seeded(seed)).map((c) => c.id);
      expect(ids).not.toContain('1a');
    }
  });
});
