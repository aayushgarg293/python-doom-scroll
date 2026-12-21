import type { PackManifest } from './types';

/** The words around a card's code that depend on what running it gives: printed text or a result table. */
export interface PackWords {
  /** Results are tables (see ./table.ts), not printed text. */
  table: boolean;
  /** Label over a syntax card's result. */
  output: string;
  /** Label over an order card's result, once the lines are in place. */
  orderOutput: string;
  /** Shown when the code gives nothing back. */
  nothing: string;
  /** Before the error name in a result sticker: "crashes: NameError". */
  errorShort: string;
  /** The sentence under a wrong answer when the code fails. */
  errorSentence: (error: string) => string;
  /** Label over the error message the language itself prints when the code crashes: "PYTHON SAYS". */
  says: string;
  /** The language's name as readers see it: "on Python 3.13" in a card's version stamp. */
  language: string;
}

const DEFAULT_ERROR_LINE = '{language} stops with a {error}.';

export function packWords(manifest: PackManifest): PackWords {
  const table = manifest.outputFormat === 'table';
  const line = manifest.errorLine ?? DEFAULT_ERROR_LINE;
  const language = manifest.language ?? manifest.name;
  return {
    table,
    output: table ? 'RESULT' : 'OUTPUT',
    orderOutput: table ? 'IT RETURNS' : 'IT PRINTS',
    nothing: table ? 'returns no table' : 'prints nothing',
    errorShort: table ? 'refused' : 'crashes',
    errorSentence: (error) =>
      line
        .replace('{name}', manifest.name)
        .replace('{language}', language)
        .replace(' a {error}', /^[AEIOU]/i.test(error) ? ' an {error}' : ' a {error}')
        .replace('{error}', error),
    says: `${language} says`,
    language,
  };
}
