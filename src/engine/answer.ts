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
 * What a reply is checked against: the right option's text; for a bug card the
 * broken line's number as text ("3"); for an order card the program with its
 * lines in the right order (so two identical lines can swap freely).
 */
export function answerOf(card: Card): string | undefined {
  if (card.type === 'order') return card.code;
  if (card.type === 'bug') {
    const line = bugLine(card);
    return line === undefined ? undefined : String(line);
  }
  return card.answer;
}

/**
 * An order card's lines, jumbled: the same jumble every time for the same card
 * (seeded by its id), and never already in the right order.
 */
export function shuffledLines(card: Card): string[] {
  const lines = (card.code ?? '').split('\n');
  let seed = 2166136261;
  for (const ch of card.id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  const next = () => {
    // mulberry32: small, fast and good enough to jumble a few lines
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...lines];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  if (out.join('\n') === lines.join('\n') && out.length > 1) out.push(out.shift()!);
  return out;
}
