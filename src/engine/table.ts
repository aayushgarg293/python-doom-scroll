import type { Card, Pack } from './types';

/**
 * Result tables, as packs with `outputFormat: "table"` write them: a header line
 * of column names, then one line per row, cells joined by " | ". NULL is a
 * missing value. scripts/sqlcheck.py writes and checks the same form.
 */
export interface Table {
  header: string[];
  rows: string[][];
}

export const CELL_SEPARATOR = ' | ';
export const NULL_CELL = 'NULL';

/** Reads a table in text form; undefined if the text isn't one (rows of different widths, say). */
export function parseTable(text: string | undefined): Table | undefined {
  if (!text || !text.trim()) return undefined;
  const [head, ...rest] = text.split('\n').map((line) => line.split(CELL_SEPARATOR));
  if (!head || head.some((c) => !c.trim())) return undefined;
  if (rest.some((r) => r.length !== head.length)) return undefined;
  return { header: head, rows: rest };
}

/** Keeps only the named columns, in the table's own order. */
export function pickColumns(table: Table, keep: (column: string) => boolean): Table {
  const idx = table.header.flatMap((c, i) => (keep(c) ? [i] : []));
  return { header: idx.map((i) => table.header[i]!), rows: table.rows.map((r) => idx.map((i) => r[i]!)) };
}

/** A column of numbers (NULLs aside) lines up on the right. */
export function isNumberColumn(table: Table, column: number): boolean {
  const values = table.rows.map((r) => r[column]!).filter((v) => v !== NULL_CELL);
  return values.length > 0 && values.every((v) => /^-?\d+(\.\d+)?$/.test(v));
}

export interface ShownTable {
  name: string;
  table: Table;
}

const words = (code: string) => new Set(code.toLowerCase().match(/[a-z_][a-z0-9_]*/g) ?? []);

/**
 * The tables a card shows above its code, so the reader can work out the answer:
 * the card's own `tables` if it lists them, else each of the pack's tables its
 * code names. Of those, only the columns the code names, unless it selects `*`
 * (or names none of them).
 */
export function tablesFor(card: Card, pack: Pack): ShownTable[] {
  if (card.tables) {
    return Object.entries(card.tables).flatMap(([name, text]) => {
      const table = parseTable(text);
      return table ? [{ name, table }] : [];
    });
  }
  if (!card.code || !pack.tables) return [];
  const named = words(card.code.replace(/'(?:[^']|'')*'/g, ' '));
  const everything = /(?:SELECT\s+|,\s*|\.)\*/i.test(card.code);
  return Object.entries(pack.tables).flatMap(([name, text]) => {
    const table = parseTable(text);
    if (!table || !named.has(name.toLowerCase())) return [];
    const columns = table.header.filter((c) => named.has(c.toLowerCase()));
    return [{ name, table: everything || columns.length === 0 ? table : pickColumns(table, (c) => named.has(c.toLowerCase())) }];
  });
}
