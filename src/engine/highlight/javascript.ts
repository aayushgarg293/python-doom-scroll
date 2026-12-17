import type { Token, TokenKind } from './index';

const KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'default', 'delete', 'do', 'else',
  'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
  'null', 'of', 'return', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'undefined', 'var',
  'void', 'while', 'yield',
]);

const BUILTINS = new Set([
  'console', 'log', 'Math', 'Number', 'String', 'Boolean', 'Array', 'Object', 'JSON', 'Promise', 'Error',
  'TypeError', 'ReferenceError', 'SyntaxError', 'RangeError', 'NaN', 'Infinity', 'setTimeout', 'setInterval',
  'parseInt', 'parseFloat', 'require',
]);

// Order matters: comments and strings first, so a // inside quotes stays a string.
// A template literal is coloured as one string, ${...} included.
const PATTERN =
  /(\/\/.*$|\/\*.*?(?:\*\/|$))|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][A-Za-z0-9_$]*)|(\s+)|(.)/g;

/** Splits one line of JavaScript into coloured tokens. Good enough for short snippets. */
export function tokenizeJavascript(line: string): Token[] {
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
