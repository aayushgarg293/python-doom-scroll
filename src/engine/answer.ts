import type { Card } from './types';

/**
 * The line a bug card's fix changes, counted from 1: the line the reader has
 * to tap. Undefined for other cards, or if `fix` doesn't change exactly one
 * line (scripts/verify_cards.py doesn't let such a card ship).
 */
export function bugLine(card: Card): number | undefined {
  if (card.type !== 'bug' || card.code === undefined || card.fix === undefined) return undefined;
  const broken = card.code.split('\n');
  const fixed = card.fix.split('\n');
  if (broken.length !== fixed.length) return undefined;
  const changed = broken.flatMap((line, i) => (line === fixed[i] ? [] : [i + 1]));
  return changed.length === 1 ? changed[0] : undefined;
}

/**
 * What a reply is checked against: the right option's text, or for a bug
 * card the broken line's number as text ("3").
 */
export function answerOf(card: Card): string | undefined {
  if (card.type === 'bug') {
    const line = bugLine(card);
    return line === undefined ? undefined : String(line);
  }
  return card.answer;
}
