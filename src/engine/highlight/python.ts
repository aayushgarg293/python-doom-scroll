import type { Token, TokenKind } from './index';

const KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue',
  'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in',
  'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
]);

const BUILTINS = new Set([
  'print', 'input', 'len', 'int', 'float', 'str', 'bool', 'list', 'dict', 'set', 'tuple', 'range',
  'type', 'round', 'abs', 'min', 'max', 'sum', 'sorted', 'open', 'enumerate', 'zip',
]);

// Order matters: comments and strings first, so a # inside quotes stays a string.
const PATTERN =
  /(#.*$)|([rRfFbB]{0,2}"(?:[^"\\]|\\.)*"?|[rRfFbB]{0,2}'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;

/** Splits one line of Python into coloured tokens. Good enough for 1–5 line snippets. */
export function tokenizePython(line: string): Token[] {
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
    else if (word) push(text, KEYWORDS.has(word) ? 'keyword' : BUILTINS.has(word) ? 'builtin' : 'plain');
    else push(text, 'plain');
  }
  return tokens;
}
