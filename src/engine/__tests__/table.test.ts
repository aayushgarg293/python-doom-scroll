import { isNumberColumn, parseTable, pickColumns, tablesFor } from '../table';
import type { Card, Pack } from '../types';

const pack: Pack = {
  manifest: { id: 't', name: 'T', topics: [{ id: 'a', title: 'A' }], cardFiles: [], outputFormat: 'table' },
  cards: [],
  tables: {
    students: 'id | name | city | marks\n1 | Riya | Pune | 82\n2 | Arjun | Delhi | NULL',
    menu: 'id | item | price\n1 | Chai | 15',
  },
};

const card = (code?: string, extra: Partial<Card> = {}): Card => ({ id: 'c', type: 'syntax', topic: 'a', level: 1, hook: 'h', code, ...extra });

describe('parseTable', () => {
  it('reads a header line and rows', () => {
    expect(parseTable('name | marks\nRiya | 82')).toEqual({ header: ['name', 'marks'], rows: [['Riya', '82']] });
  });

  it('allows a result with no rows', () => {
    expect(parseTable('name')).toEqual({ header: ['name'], rows: [] });
  });

  it('refuses rows of the wrong width, and empty text', () => {
    expect(parseTable('a | b\n1')).toBeUndefined();
    expect(parseTable('')).toBeUndefined();
    expect(parseTable(undefined)).toBeUndefined();
  });

  it('spots number columns, NULLs aside', () => {
    const t = parseTable(pack.tables!.students)!;
    expect(isNumberColumn(t, 0)).toBe(true);
    expect(isNumberColumn(t, 1)).toBe(false);
    expect(isNumberColumn(t, 3)).toBe(true);
  });

  it('picks columns in the table order', () => {
    const t = parseTable(pack.tables!.students)!;
    expect(pickColumns(t, (c) => c === 'marks' || c === 'name')).toEqual({ header: ['name', 'marks'], rows: [['Riya', '82'], ['Arjun', 'NULL']] });
  });
});

describe('tablesFor', () => {
  it('shows the tables the code names, with only the columns it names', () => {
    const shown = tablesFor(card("SELECT name\nFROM students\nWHERE city = 'Pune';"), pack);
    expect(shown).toEqual([{ name: 'students', table: { header: ['name', 'city'], rows: [['Riya', 'Pune'], ['Arjun', 'Delhi']] } }]);
  });

  it('shows every column for SELECT * and when no column is named', () => {
    expect(tablesFor(card('SELECT * FROM menu;'), pack)[0]!.table.header).toEqual(['id', 'item', 'price']);
    expect(tablesFor(card('SELECT COUNT(*) AS n FROM menu;'), pack)[0]!.table.header).toEqual(['id', 'item', 'price']);
  });

  it("ignores names inside quotes, and isn't fooled by case", () => {
    expect(tablesFor(card("SELECT ITEM FROM Menu WHERE item = 'students';"), pack).map((s) => s.name)).toEqual(['menu']);
  });

  it("uses a card's own tables when it lists them, even none", () => {
    expect(tablesFor(card('SELECT 1;', { tables: { menu: 'item\nChai' } }), pack)).toEqual([
      { name: 'menu', table: { header: ['item'], rows: [['Chai']] } },
    ]);
    expect(tablesFor(card('SELECT * FROM menu;', { tables: {} }), pack)).toEqual([]);
  });

  it('shows nothing without code or a dataset', () => {
    expect(tablesFor(card(undefined), pack)).toEqual([]);
    expect(tablesFor(card('SELECT * FROM menu;'), { ...pack, tables: undefined })).toEqual([]);
  });
});
