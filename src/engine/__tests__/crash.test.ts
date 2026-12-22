import { crashLineRoles } from '../crash';

describe('crashLineRoles', () => {
  it("picks out the error at the end of a Python traceback", () => {
    const lines = [
      'Traceback (most recent call last):',
      '  File "main.py", line 2, in <module>',
      '    print(chai_count)',
      "NameError: name 'chai_count' is not defined",
    ];
    expect(crashLineRoles(lines)).toEqual(['signpost', 'signpost', 'text', 'error']);
  });

  it('picks out the error above the "at" lines Node prints', () => {
    const lines = [
      'main.js:2',
      '  return cup * 15;',
      '  ^',
      '',
      'ReferenceError: cup is not defined',
      '    at total (main.js:2:3)',
      '    at Object.<anonymous> (main.js:4:13)',
    ];
    expect(crashLineRoles(lines)).toEqual(['signpost', 'text', 'text', 'text', 'error', 'signpost', 'signpost']);
  });

  it('treats a one-line message as the error', () => {
    expect(crashLineRoles(['  File "main.py", line 1', 'SyntaxError: invalid syntax'])).toEqual(['signpost', 'error']);
  });
});
