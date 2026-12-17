import { tokenizeLine } from '../highlight';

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
