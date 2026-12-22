import { tokenizeHtml } from './html';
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
  html: tokenizeHtml,
};

/** The language a card's own file is written in, from its name; undefined for data (text, JSON), shown as a note. */
const FILE_LANGUAGES: Record<string, string> = { '.py': 'python', '.js': 'javascript', '.html': 'html' };

export function languageOfFile(name: string): string | undefined {
  const dot = name.lastIndexOf('.');
  return dot < 0 ? undefined : FILE_LANGUAGES[name.slice(dot)];
}

/** What a card's own code is called beside its files, the file you run: "main.py", "main.js". */
const MAIN_FILES: Record<string, string> = { python: 'main.py', javascript: 'main.js' };

export function mainFileName(language: string | undefined): string {
  return (language && MAIN_FILES[language]) || 'main';
}

/**
 * A tab, made visible: an arrow filling 4 columns, the way editors that show
 * whitespace draw one. A raw tab's width differs from screen to screen, and
 * tab-versus-spaces cards need the reader to see which is which.
 */
export function showTabs(text: string): string {
  return text.replace(/\t/g, '→   ');
}

export function tokenizeLine(line: string, language: string | undefined): Token[] {
  const tokenize = language ? TOKENIZERS[language] : undefined;
  const tokens = tokenize ? tokenize(line) : [{ text: line, kind: 'plain' as const }];
  return line.includes('\t') ? tokens.map((t) => ({ ...t, text: showTabs(t.text) })) : tokens;
}
