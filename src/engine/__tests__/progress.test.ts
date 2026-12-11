import { emptyProgress, markSeen, parseProgress, recordAnswer, stats } from '../progress';
import type { Card } from '../types';

const quiz: Card = { id: 'q1', type: 'quiz', topic: 't', level: 1, hook: 'h', options: ['a', 'b'], answer: 'b' };

describe('progress', () => {
  it('marks cards seen and remembers the current card', () => {
    const p = markSeen(emptyProgress(), 'q1');
    expect(p.cards.q1?.seen).toBe(true);
    expect(p.currentCardId).toBe('q1');
  });

  it('counts only the first answer', () => {
    let p = recordAnswer(emptyProgress(), quiz, 'a', 1);
    p = recordAnswer(p, quiz, 'b', 2);
    expect(p.cards.q1).toEqual({ seen: true, chosen: 'a', correct: false, answeredAt: 1 });
    expect(stats(p)).toEqual({ seen: 1, answered: 1, correct: 0 });
  });

  it('survives missing or broken saves', () => {
    expect(parseProgress(null)).toEqual(emptyProgress());
    expect(parseProgress('not json')).toEqual(emptyProgress());
    expect(parseProgress('{"version":9}')).toEqual(emptyProgress());
    const saved = JSON.stringify(markSeen(emptyProgress(), 'x'));
    expect(parseProgress(saved).currentCardId).toBe('x');
  });
});
