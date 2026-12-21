import { traceGrid } from '../trace';
import type { Card } from '../types';

const card = (over: Partial<Card> = {}): Card => ({
  id: 'dsa-test-001',
  type: 'trace',
  topic: 't',
  level: 1,
  hook: 'Watch it.',
  code: 'total = 0\nfor run in [4, 6]:\n    total += run',
  watch: ['run', 'total'],
  rows: [
    ['\u2013', '0'],
    ['4', '4'],
    ['6', '10'],
  ],
  blank: [2, 1],
  options: ['10', '6', '4', '0'],
  answer: '10',
  ...over,
});

describe('traceGrid', () => {
  it('labels the rows: before the loop, then each pass', () => {
    const grid = traceGrid(card())!;
    expect(grid.header).toEqual(['', 'run', 'total']);
    expect(grid.rows.map((r) => r.label)).toEqual(['before', 'pass 1', 'pass 2']);
    expect(grid.blank).toEqual([2, 1]);
  });

  it('sizes each column to its widest text', () => {
    expect(traceGrid(card())!.widths).toEqual([6, 3, 5]);
  });

  it('gives nothing for other cards or a malformed table', () => {
    expect(traceGrid(card({ type: 'predict' }))).toBeUndefined();
    expect(traceGrid(card({ blank: [5, 0] }))).toBeUndefined();
    expect(traceGrid(card({ rows: [['1'], ['2', '3']] }))).toBeUndefined();
  });
});
