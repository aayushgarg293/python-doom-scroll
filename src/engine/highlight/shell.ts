import type { Token, TokenKind } from './index';

// A # comment, text in quotes, spaces, the marks that start a new command (&& || | ;), or a word.
const PATTERN = /(#.*$)|("(?:[^"\\]|\\.)*"?|'[^']*'?)|(\s+)|(&&|\|\||[|;])|([^\s"'|;&]+)/g;

/**
 * Splits one line of shell commands into coloured tokens: each command's name as a keyword,
 * options (-a, --staged) as builtins, quoted text as strings, whole numbers as numbers.
 */
export function tokenizeShell(line: string): Token[] {
  const tokens: Token[] = [];
  const push = (text: string, kind: TokenKind) => {
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind) last.text += text;
    else tokens.push({ text, kind });
  };
  let commandNext = true;
  for (const m of line.matchAll(PATTERN)) {
    const [text, comment, string, space, separator, word] = m;
    if (comment) push(text, 'comment');
    else if (string) {
      push(text, 'string');
      commandNext = false;
    } else if (space) push(text, 'plain');
    else if (separator) {
      push(text, 'plain');
      commandNext = true;
    } else if (word) {
      push(text, commandNext ? 'keyword' : word.startsWith('-') ? 'builtin' : /^\d+$/.test(word) ? 'number' : 'plain');
      commandNext = false;
    }
  }
  return tokens;
}
