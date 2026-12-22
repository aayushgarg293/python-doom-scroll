import { languageOfFile, mainFileName, tokenizeLine } from '../highlight';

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

  it('colours JavaScript: keywords, console.log, quotes, template literals and comments', () => {
    expect(tokenizeLine("const chai = 'a // b'; // note", 'javascript')).toEqual([
      { text: 'const', kind: 'keyword' },
      { text: ' chai = ', kind: 'plain' },
      { text: "'a // b'", kind: 'string' },
      { text: '; ', kind: 'plain' },
      { text: '// note', kind: 'comment' },
    ]);
    expect(tokenizeLine('console.log(`${n} cups`, 2);', 'javascript').map((t) => [t.text, t.kind])).toEqual([
      ['console', 'builtin'],
      ['.', 'plain'],
      ['log', 'builtin'],
      ['(', 'plain'],
      ['`${n} cups`', 'string'],
      [', ', 'plain'],
      ['2', 'number'],
      [');', 'plain'],
    ]);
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

describe('html and file names', () => {
  it('colours tags, attribute names and values', () => {
    expect(tokenizeLine('<p id="bill">Total</p>', 'html')).toEqual([
      { text: '<p', kind: 'keyword' },
      { text: ' ', kind: 'plain' },
      { text: 'id', kind: 'builtin' },
      { text: '=', kind: 'plain' },
      { text: '"bill"', kind: 'string' },
      { text: '>', kind: 'keyword' },
      { text: 'Total', kind: 'plain' },
      { text: '</p>', kind: 'keyword' },
    ]);
  });

  it('knows code files from data files', () => {
    expect(languageOfFile('index.html')).toBe('html');
    expect(languageOfFile('menu.js')).toBe('javascript');
    expect(languageOfFile('menu.json')).toBeUndefined();
    expect(mainFileName('javascript')).toBe('main.js');
  });
});
