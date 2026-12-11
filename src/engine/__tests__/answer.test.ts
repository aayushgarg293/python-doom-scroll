import { answerOf, bugLine } from '../answer';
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
