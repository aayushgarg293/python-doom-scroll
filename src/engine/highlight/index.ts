import { tokenizePython } from './python';
import { tokenizeShell } from './shell';
import { tokenizeSql } from './sql';

export type TokenKind = 'keyword' | 'builtin' | 'string' | 'number' | 'comment' | 'plain';

export interface Token {
  text: string;
  kind: TokenKind;
  /** The pack's prompt ("$ "), drawn before a line: coloured like a comment, never slanted. */
  prompt?: boolean;
}

type Tokenizer = (line: string) => Token[];

/** Code colouring per pack runner. Packs without one get plain text. */
const TOKENIZERS: Record<string, Tokenizer> = {
  python: tokenizePython,
  sql: tokenizeSql,
  shell: tokenizeShell,
};

export function tokenizeLine(line: string, language: string | undefined): Token[] {
  const tokenize = language ? TOKENIZERS[language] : undefined;
  return tokenize ? tokenize(line) : [{ text: line, kind: 'plain' }];
}

/** A line's tokens as a card draws them: after the pack's prompt, when it has one. */
export function codeTokens(line: string, language: string | undefined, prompt: string | undefined): Token[] {
  const tokens = tokenizeLine(line, language);
  return prompt ? [{ text: prompt, kind: 'comment', prompt: true }, ...tokens] : tokens;
}
