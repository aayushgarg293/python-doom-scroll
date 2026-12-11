/**
 * How a card shows its pretend typing (`stdin`): one entry per typed line,
 * with spaces at either end made visible as ␣, since they're easy to miss
 * and sometimes they're the whole point of the card.
 */
export function typedLines(stdin: string): string[] {
  const lines = stdin.split('\n');
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines.map((line) => {
    const start = line.length - line.trimStart().length;
    const end = line.length - line.trimEnd().length;
    if (start === line.length) return '␣'.repeat(line.length);
    return '␣'.repeat(start) + line.trim() + '␣'.repeat(end);
  });
}
