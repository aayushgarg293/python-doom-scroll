import { packs } from '../../../content/packs';
import { answerOf, bugLine, shownOptions, shuffledLines } from '../answer';
import type { Card } from '../types';

const bug: Card = {
  id: 'py-lists-001',
  type: 'bug',
  topic: 'lists',
  level: 1,
  hook: 'Asking for the last team crashes.',
  code: 'teams = ["CSK", "MI"]\nprint(teams[2])',
  fix: 'teams = ["CSK", "MI"]\nprint(teams[1])',
  error: 'IndexError',
};

describe('answers', () => {
  it('finds the line a bug card fixes', () => {
    expect(bugLine(bug)).toBe(2);
    expect(answerOf(bug)).toBe('2');
  });

  it('gives up when the fix changes more or fewer than one line', () => {
    expect(bugLine({ ...bug, fix: bug.code })).toBeUndefined();
    expect(bugLine({ ...bug, fix: 'a\nb' })).toBeUndefined();
    expect(bugLine({ ...bug, fix: 'only one line' })).toBeUndefined();
  });

  it('uses the answer text for other cards', () => {
    expect(answerOf({ ...bug, type: 'predict', answer: '3' })).toBe('3');
    expect(bugLine({ ...bug, type: 'predict' })).toBeUndefined();
  });
});

describe('order cards', () => {
  const order: Card = { id: 'py-x-001', type: 'order', topic: 't', level: 2, hook: 'h', code: 'a = 1\nb = a + 1\nprint(b)', output: '2' };

  it('checks a reply against the program in the right order', () => {
    expect(answerOf(order)).toBe('a = 1\nb = a + 1\nprint(b)');
  });

  it('jumbles the lines the same way every time, never in the right order', () => {
    const first = shuffledLines(order);
    expect(shuffledLines(order)).toEqual(first);
    expect(first.join('\n')).not.toBe(order.code);
    expect([...first].sort()).toEqual(order.code!.split('\n').sort());
  });

  it('still jumbles a two-line program', () => {
    const two = { ...order, id: 'py-x-002', code: 'a = 1\nprint(a)' };
    expect(shuffledLines(two)).toEqual(['print(a)', 'a = 1']);
  });
});

describe('shownOptions', () => {
  const quiz = (id: string, options: string[], answer: string): Card => ({
    id,
    type: 'quiz',
    topic: 't',
    level: 1,
    hook: 'h',
    options,
    answer,
    explanation: 'e',
  });

  it('keeps every option, and the same order on every visit', () => {
    const card = quiz('py-x-001', ['right', 'b', 'c', 'd'], 'right');
    expect([...shownOptions(card)].sort()).toEqual(['b', 'c', 'd', 'right']);
    expect(shownOptions(card)).toEqual(shownOptions(card));
  });

  it('keeps the wrong options in their written order', () => {
    const shown = shownOptions(quiz('py-x-002', ['right', 'b', 'c', 'd'], 'right'));
    expect(shown.filter((o) => o !== 'right')).toEqual(['b', 'c', 'd']);
  });

  it('shows numbers smallest first', () => {
    expect(shownOptions(quiz('n', ['8', '-2', '10', '3.5'], '8'))).toEqual(['-2', '3.5', '8', '10']);
  });

  it('always puts a catch-all like Error last, right or wrong', () => {
    expect(shownOptions(quiz('e1', ['Error', 'a', 'b', 'c'], 'Error'))).toEqual(['a', 'b', 'c', 'Error']);
    expect(shownOptions(quiz('e2', ['a', 'Nothing at all', 'b', 'c'], 'a')).at(-1)).toBe('Nothing at all');
  });

  it('leaves cards without a matching answer alone', () => {
    expect(shownOptions(quiz('z', ['a', 'b'], 'c'))).toEqual(['a', 'b']);
  });

  it('spreads right answers evenly over every shipped pack', () => {
    for (const pack of packs) {
      const slots = [0, 0, 0, 0];
      let n = 0;
      for (const card of pack.cards) {
        if (card.options?.length !== 4 || card.answer === undefined) continue;
        const shown = shownOptions(card);
        if (shown.every((o) => /^-?\d/.test(o)) || /^(Error|Nothing|Neither|None of|All)/.test(shown[3]!)) continue;
        slots[shown.indexOf(card.answer)]! += 1;
        n += 1;
      }
      // Free to move: none of the four slots may hold the answer much more than a quarter of the time.
      for (const s of slots) expect(s / n).toBeLessThan(0.35);
    }
  });
});
