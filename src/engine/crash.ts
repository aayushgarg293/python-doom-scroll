/** The part each line plays in a crash message, as a language prints it. */
export type CrashLineRole = 'signpost' | 'text' | 'error';

// Signposts say where things happened: Python's "Traceback (most recent call last):" and its File
// lines; Node's "main.js:2" over the quoted line and the "at …" lines under the error.
const SIGNPOST = /^(?:Traceback \(|\s{2}File "|\s+at |[\w.<>-]+:\d+$)/;

/**
 * The role of each line: the error (the last line that isn't a signpost: Python's final line, or
 * Node's line above its "at …" list) stands out, signposts dim, and the quoted code reads as text.
 */
export function crashLineRoles(lines: string[]): CrashLineRole[] {
  const roles: CrashLineRole[] = lines.map((line) => (SIGNPOST.test(line) ? 'signpost' : 'text'));
  for (let i = lines.length - 1; i >= 0; i--) {
    if (roles[i] === 'text' && lines[i]!.trim() !== '') {
      roles[i] = 'error';
      break;
    }
  }
  return roles;
}
