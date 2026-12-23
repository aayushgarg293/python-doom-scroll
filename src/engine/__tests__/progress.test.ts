import { dayKey, emptyProgress, markSeen, parseProgress, recordAnswer, stats, touchStreak } from '../progress';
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

describe('streak', () => {
  it('counts days in a row and starts over after a gap', () => {
    let p = touchStreak(emptyProgress(), '2026-12-30');
    expect(p.streak).toEqual({ days: 1, lastDay: '2026-12-30' });
    expect(touchStreak(p, '2026-12-30')).toBe(p);
    p = touchStreak(p, '2026-12-31');
    p = touchStreak(p, '2027-01-01');
    expect(p.streak).toEqual({ days: 3, lastDay: '2027-01-01' });
    p = touchStreak(p, '2027-01-03');
    expect(p.streak).toEqual({ days: 1, lastDay: '2027-01-03' });
  });

  it('crosses month ends and keeps the streak in saves', () => {
    const p = touchStreak(touchStreak(emptyProgress(), '2027-02-28'), '2027-03-01');
    expect(p.streak?.days).toBe(2);
    expect(parseProgress(JSON.stringify(p)).streak).toEqual(p.streak);
    expect(parseProgress(JSON.stringify({ ...p, streak: { days: 'x' } })).streak).toBeUndefined();
  });

  it('writes local dates as YYYY-MM-DD', () => {
    expect(dayKey(new Date(2027, 0, 5))).toBe('2027-01-05');
  });
});
