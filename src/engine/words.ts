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
  /** Label over the crash message a card shows as a little terminal: "PYTHON SAYS". */
  says: string;
}

const DEFAULT_ERROR_LINE = '{name} stops with a {error}.';

export function packWords(manifest: PackManifest): PackWords {
  const table = manifest.outputFormat === 'table';
  const line = manifest.errorLine ?? DEFAULT_ERROR_LINE;
  return {
    table,
    output: table ? 'RESULT' : 'OUTPUT',
    orderOutput: table ? 'IT RETURNS' : 'IT PRINTS',
    nothing: table ? 'returns no table' : 'prints nothing',
    errorShort: table ? 'refused' : 'crashes',
    errorSentence: (error) => line.replace('{name}', manifest.name).replace('{error}', error),
    says: `${manifest.name.toUpperCase()} SAYS`,
  };
}
