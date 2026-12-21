import { codeTokens, tokenizeLine } from '../highlight';

describe('python highlighting', () => {
  it('colours builtins, strings, numbers and comments', () => {
    expect(tokenizeLine('print("Hi # there", 82)  # note', 'python')).toEqual([
      { text: 'print', kind: 'builtin' },
      { text: '(', kind: 'plain' },
      { text: '"Hi # there"', kind: 'string' },
      { text: ', ', kind: 'plain' },
      { text: '82', kind: 'number' },
      { text: ')  ', kind: 'plain' },
      { text: '# note', kind: 'comment' },
    ]);
  });

  it('keeps names with digits whole and spots keywords', () => {
    const tokens = tokenizeLine('if chai2 is None:', 'python');
    expect(tokens.filter((t) => t.kind === 'keyword').map((t) => t.text)).toEqual(['if', 'is', 'None']);
    expect(tokens.some((t) => t.kind === 'number')).toBe(false);
  });

  it('leaves unknown languages plain', () => {
    expect(tokenizeLine('SELECT 1', undefined)).toEqual([{ text: 'SELECT 1', kind: 'plain' }]);
  });
});

describe('tabs', () => {
  it('draws a tab as a visible arrow, 4 columns wide', () => {
    const text = tokenizeLine('\treturn total', 'python')
      .map((t) => t.text)
      .join('');
    expect(text).toBe('→   return total');
  });
});

describe('shell', () => {
  const kinds = (line: string) => tokenizeLine(line, 'shell').map((t) => [t.text, t.kind]);

  it('colours the command, its options and quoted text', () => {
    expect(kinds('ls -a')).toEqual([
      ['ls', 'keyword'],
      [' ', 'plain'],
      ['-a', 'builtin'],
    ]);
    expect(kinds('git commit -m "Add menu"')).toEqual([
      ['git', 'keyword'],
      [' commit ', 'plain'],
      ['-m', 'builtin'],
      [' ', 'plain'],
      ['"Add menu"', 'string'],
    ]);
  });

  it('starts a new command after ; && and |', () => {
    expect(tokenizeLine('cd shop && ls', 'shell').filter((t) => t.kind === 'keyword').map((t) => t.text)).toEqual(['cd', 'ls']);
  });

  it('keeps a # inside a word, and colours a comment', () => {
    expect(kinds('echo chai#2')).toEqual([
      ['echo', 'keyword'],
      [' chai#2', 'plain'],
    ]);
    expect(kinds('ls # look')).toEqual([
      ['ls', 'keyword'],
      [' ', 'plain'],
      ['# look', 'comment'],
    ]);
  });
});

describe('codeTokens', () => {
  it("draws the pack's prompt before the line, marked as the prompt", () => {
    expect(codeTokens('pwd', 'shell', '$ ')).toEqual([
      { text: '$ ', kind: 'comment', prompt: true },
      { text: 'pwd', kind: 'keyword' },
    ]);
    expect(codeTokens('pwd', 'shell', undefined)).toEqual([{ text: 'pwd', kind: 'keyword' }]);
  });
});
