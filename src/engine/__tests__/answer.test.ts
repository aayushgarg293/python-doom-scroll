import { answerOf, bugLine, shuffledLines } from '../answer';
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
