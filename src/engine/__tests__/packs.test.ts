/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

import { packs } from '../../../content/packs';
import palette from '../../palette.json';
import { tokenizeLine } from '../highlight';
import { packColors, summarize } from '../summary';
import { parseTable } from '../table';
import { emptyProgress } from '../progress';
import type { Pack } from '../types';
import { packWords } from '../words';
import { skinFor } from '../../theme';

const pack = (extra: Partial<Pack['manifest']> = {}): Pack => ({
  manifest: {
    id: 'p',
    name: 'Pack',
    topics: [
      { id: 'b', title: 'B', order: 2, colors: ['mint'] },
      { id: 'a', title: 'A', order: 1, colors: ['neel', 'haldi'] },
      { id: 'empty', title: 'Empty', order: 3 },
    ],
    sprinkleTopics: [{ id: 'fun', title: 'Fun' }],
    cardFiles: [],
    ...extra,
  },
  cards: [
    { id: 'a1', type: 'fact', topic: 'a', level: 1, hook: 'a1', body: 'b' },
    { id: 'b1', type: 'fact', topic: 'b', level: 1, hook: 'b1', body: 'b' },
    { id: 'f1', type: 'fact', topic: 'fun', level: 1, hook: 'f1', body: 'b' },
  ],
});

describe('the shipped packs', () => {
  it('have different ids, so each keeps its own progress', () => {
    const ids = packs.map((p) => p.manifest.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(packs.length).toBeGreaterThan(1);
  });

  it('use palette colours on the picker', () => {
    for (const p of packs) {
      for (const c of packColors(p, ['haldi'])) expect(Object.keys(palette)).toContain(c);
    }
  });

  it('ship datasets and table answers the app can read', () => {
    for (const p of packs) {
      if (p.manifest.outputFormat !== 'table') continue;
      expect(Object.keys(p.tables ?? {}).length).toBeGreaterThan(0);
      for (const text of Object.values(p.tables ?? {})) expect(parseTable(text)).toBeDefined();
      for (const c of p.cards) {
        if (c.type === 'predict') for (const o of c.options ?? []) if (o !== 'Error') expect(parseTable(o)).toBeDefined();
        if (c.output) expect(parseTable(c.output)).toBeDefined();
      }
    }
  });
});

describe('summarize', () => {
  it('counts feed cards, topics with cards, and where to resume', () => {
    const progress = { ...emptyProgress(), currentCardId: 'b1', cards: { a1: { seen: true }, b1: { seen: true }, gone: { seen: true } } };
    expect(summarize(pack(), progress)).toMatchObject({ total: 3, topics: 2, seen: 2, resumeAt: 2 });
    expect(summarize(pack(), emptyProgress()).resumeAt).toBe(0);
  });
});

describe('packColors', () => {
  it("uses the pack's colours, else its first topic's", () => {
    expect(packColors(pack({ colors: ['sindoor'] }), ['x'])).toEqual(['sindoor']);
    expect(packColors(pack(), ['x'])).toEqual(['neel', 'haldi']);
    expect(packColors(pack({ topics: [] }), ['x'])).toEqual(['x']);
  });
});

describe('packWords', () => {
  it('speaks of printing by default and of tables for table packs', () => {
    const text = packWords(pack().manifest);
    expect(text.table).toBe(false);
    expect(text.errorSentence('NameError')).toBe('Pack stops with a NameError.');
    const table = packWords(pack({ outputFormat: 'table', errorLine: 'The database refuses: {error}.' }).manifest);
    expect(table.table).toBe(true);
    expect(table.output).toBe('RESULT');
    expect(table.errorSentence('unknown column')).toBe('The database refuses: unknown column.');
  });

  it("names the pack's language, which can differ from the pack's name", () => {
    expect(packWords(pack().manifest).says).toBe('Pack says');
    const algo = packWords(pack({ name: 'Algorithms', language: 'Python' }).manifest);
    expect(algo.says).toBe('Python says');
    expect(algo.errorSentence('IndexError')).toBe('Python stops with an IndexError.');
  });

  it("lets a pack rename a card label, in each look's own style", () => {
    const labels = { predict: 'What does this return?' };
    expect(skinFor(undefined, 'haldi', labels).labels.predict).toBe('WHAT DOES THIS RETURN?');
    expect(skinFor('zine', 'haldi', labels).labels.predict).toBe('What does this return?');
    expect(skinFor(undefined, 'haldi').labels.predict).toBe('WHAT DOES THIS PRINT?');
  });
});

describe('SQL colouring', () => {
  it('colours keywords in any case, functions, text and numbers', () => {
    expect(tokenizeLine("SELECT COUNT(*) AS n FROM menu WHERE item = 'it''s' -- hi", 'sql')).toEqual([
      { text: 'SELECT', kind: 'keyword' },
      { text: ' ', kind: 'plain' },
      { text: 'COUNT', kind: 'builtin' },
      { text: '(*) ', kind: 'plain' },
      { text: 'AS', kind: 'keyword' },
      { text: ' n ', kind: 'plain' },
      { text: 'FROM', kind: 'keyword' },
      { text: ' menu ', kind: 'plain' },
      { text: 'WHERE', kind: 'keyword' },
      { text: ' item = ', kind: 'plain' },
      { text: "'it''s'", kind: 'string' },
      { text: ' ', kind: 'plain' },
      { text: '-- hi', kind: 'comment' },
    ]);
    expect(tokenizeLine('where price > 20', 'sql').map((t) => t.kind)).toEqual(['keyword', 'plain', 'number']);
  });
});

describe('the engine', () => {
  // Packs bring their subject; the app's code never names one. Code colouring is
  // registered per language, so src/engine/highlight is the one place that may.
  it("doesn't mention any pack's subject in its code", () => {
    const root = join(__dirname, '..', '..');
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) {
          if (name !== '__tests__' && name !== 'highlight') walk(path);
        } else if (/\.tsx?$/.test(name)) files.push(path);
      }
    };
    walk(root);
    const offenders = files.filter((f) => {
      const code = readFileSync(f, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      return /python|\bsql\b/i.test(code);
    });
    expect(offenders).toEqual([]);
  });
});
