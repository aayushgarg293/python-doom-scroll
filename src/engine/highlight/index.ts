import { tokenizeJavascript } from './javascript';
import { tokenizePython } from './python';
import { tokenizeSql } from './sql';

export type TokenKind = 'keyword' | 'builtin' | 'string' | 'number' | 'comment' | 'plain';

export interface Token {
  text: string;
  kind: TokenKind;
}

type Tokenizer = (line: string) => Token[];

/** Code colouring per pack runner. Packs without one get plain text. */
const TOKENIZERS: Record<string, Tokenizer> = {
  python: tokenizePython,
  sql: tokenizeSql,
  javascript: tokenizeJavascript,
};

export function tokenizeLine(line: string, language: string | undefined): Token[] {
  const tokenize = language ? TOKENIZERS[language] : undefined;
  return tokenize ? tokenize(line) : [{ text: line, kind: 'plain' }];
}
