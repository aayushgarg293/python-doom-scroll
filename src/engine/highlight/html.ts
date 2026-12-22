import type { Token, TokenKind } from './index';

// Comments, then tags (<h1, </h1, >), attribute values in quotes, attribute names inside a tag, and text.
const PATTERN = /(<!--.*?(?:-->|$))|(<\/?[A-Za-z][\w-]*|\/?>)|("[^"]*"?|'[^']*'?)|([A-Za-z][\w-]*)(?==)|(\s+|[^<>"'=\s]+|.)/g;

/** Splits one line of HTML into coloured tokens: tags as keywords, attribute names as builtins, values as strings. */
export function tokenizeHtml(line: string): Token[] {
  const tokens: Token[] = [];
  const push = (text: string, kind: TokenKind) => {
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind) last.text += text;
    else tokens.push({ text, kind });
  };
  let inTag = false;
  for (const m of line.matchAll(PATTERN)) {
    const [text, comment, tag, value, attr] = m;
    if (comment) push(text, 'comment');
    else if (tag) {
      inTag = !tag.endsWith('>');
      push(text, 'keyword');
    } else if (value && inTag) push(text, 'string');
    else if (attr && inTag) push(text, 'builtin');
    else push(text, 'plain');
  }
  return tokens;
}
