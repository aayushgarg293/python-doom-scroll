import type { Token, TokenKind } from './index';

const KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'AS', 'ON', 'JOIN', 'INNER', 'LEFT', 'RIGHT',
  'FULL', 'OUTER', 'CROSS', 'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'ASC', 'DESC', 'DISTINCT', 'ALL',
  'UNION', 'INTERSECT', 'EXCEPT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DROP',
  'ALTER', 'ADD', 'COLUMN', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'UNIQUE', 'DEFAULT', 'CHECK', 'CONSTRAINT',
  'INDEX', 'VIEW', 'BETWEEN', 'LIKE', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'WITH', 'OVER', 'PARTITION',
  'TRUE', 'FALSE', 'BEGIN', 'COMMIT', 'ROLLBACK', 'TRANSACTION', 'INTEGER', 'INT', 'VARCHAR', 'CHAR', 'DATE',
  'BOOLEAN', 'DECIMAL', 'NUMERIC', 'IF',
]);

const FUNCTIONS = new Set([
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'UPPER', 'LOWER', 'LENGTH', 'COALESCE', 'NULLIF', 'CONCAT', 'SUBSTR',
  'TRIM', 'REPLACE', 'ABS', 'CAST', 'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD',
]);

// Comments and text in quotes first, so a -- inside quotes stays text.
const PATTERN = /(--.*$)|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;

/** Splits one line of SQL into coloured tokens. Keywords count in any case, as SQL itself does. */
export function tokenizeSql(line: string): Token[] {
  const tokens: Token[] = [];
  const push = (text: string, kind: TokenKind) => {
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind) last.text += text;
    else tokens.push({ text, kind });
  };
  for (const m of line.matchAll(PATTERN)) {
    const [text, comment, string, number, word] = m;
    if (comment) push(text, 'comment');
    else if (string) push(text, 'string');
    else if (number) push(text, 'number');
    else if (word) {
      const upper = word.toUpperCase();
      push(text, KEYWORDS.has(upper) ? 'keyword' : FUNCTIONS.has(upper) ? 'builtin' : 'plain');
    } else push(text, 'plain');
  }
  return tokens;
}
