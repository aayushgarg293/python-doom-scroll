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

/** A seed from a card's id (FNV-1a), so a card's jumble is the same on every phone and every visit. */
function idSeed(id: string): number {
  let seed = 2166136261;
  for (const ch of id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  return seed >>> 0;
}

const NUMBER = /^-?\d+(\.\d+)?$/;
/** Options that read as a last resort ("Error", "Nothing at all"): they always go last. */
const CATCH_ALL = /^(Error|Nothing|Neither|None of|All three|All of them)\b/;

/**
 * A question's options in the order they're shown. Writers tend to put the
 * right answer first, so where it sits is picked by the card's id instead: the
 * same place every visit, but spread evenly over a pack. Numbers are shown
 * smallest first, and a catch-all like "Error" always comes last, whether
 * it's the answer or not. The other options keep the order they're written in.
 */
export function shownOptions(card: Card): string[] {
  const options = card.options ?? [];
  const answer = card.answer;
  if (answer === undefined || !options.includes(answer)) return options;
  if (options.every((o) => NUMBER.test(o))) return [...options].sort((a, b) => Number(a) - Number(b));
  const last = options.filter((o) => CATCH_ALL.test(o));
  const rest = options.filter((o) => o !== answer && !last.includes(o));
  if (last.includes(answer)) return [...rest, ...last];
  const slot = idSeed(card.id) % (rest.length + 1);
  return [...rest.slice(0, slot), answer, ...rest.slice(slot), ...last];
}

/**
 * An order card's lines, jumbled: the same jumble every time for the same card
 * (seeded by its id), and never already in the right order.
 */
export function shuffledLines(card: Card): string[] {
  const lines = (card.code ?? '').split('\n');
  let seed = idSeed(card.id) | 0;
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
