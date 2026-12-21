import type { Card } from './types';

/** A trace card's table, ready to draw: one column per watched variable, one row per pass of the loop. */
export interface TraceGrid {
  /** The row-label column's heading, then the watched variables' names. */
  header: string[];
  rows: { label: string; cells: string[] }[];
  /** The cell the reader fills in: [row, column], counted from 0 (columns don't count the label). */
  blank: [number, number];
  /** Each column's width in characters, label column first, so a monospaced table lines up. */
  widths: number[];
}

/** What the blank cell shows before it's answered. */
export const BLANK = '?';

/**
 * A trace card's rows, with labels: "before" for the values just before the
 * loop starts, then "pass 1", "pass 2"… Undefined if the card isn't a trace
 * card with a well-formed table (scripts/verify_cards.py won't ship one).
 */
export function traceGrid(card: Card): TraceGrid | undefined {
  const { watch, rows, blank } = card;
  if (card.type !== 'trace' || !watch?.length || !rows?.length || !blank) return undefined;
  if (rows.some((r) => r.length !== watch.length)) return undefined;
  const [r, c] = blank;
  if (r < 0 || r >= rows.length || c < 0 || c >= watch.length) return undefined;
  const labelled = rows.map((cells, i) => ({ label: i === 0 ? 'before' : `pass ${i}`, cells }));
  const header = ['', ...watch];
  const widths = header.map((h, col) =>
    Math.max(h.length, BLANK.length, ...labelled.map((row) => (col === 0 ? row.label : row.cells[col - 1]!).length)),
  );
  return { header, rows: labelled, blank: [r, c], widths };
}
