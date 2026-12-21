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
  /** Over a crash message, as the language prints it: "Python says". */
  says: string;
  /** Before a version number in the stamp on a version-bound card: "on Python 3.13". */
  checkedOn: string;
  /** The same in the arcade mood's pixel font, which has room for two letters: "PY 3.13". */
  checkedOnShort: string;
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
    says: `${manifest.name} says`,
    checkedOn: `on ${manifest.name}`,
    checkedOnShort: manifest.name.slice(0, 2).toUpperCase(),
  };
}

/** The version of the pack's language a card's output was checked on ("3.13"), kept in the field named after its runner. */
export function checkedOn(card: object, manifest: PackManifest): string | undefined {
  if (!manifest.runner) return undefined;
  const stamp = (card as Record<string, unknown>)[manifest.runner];
  return typeof stamp === 'string' ? stamp : undefined;
}
