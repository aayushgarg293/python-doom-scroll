import { typedLines } from '../typed';

describe('typedLines', () => {
  it('splits typed lines and ignores a final Enter', () => {
    expect(typedLines('5\n5')).toEqual(['5', '5']);
    expect(typedLines('Pune\n')).toEqual(['Pune']);
  });

  it('marks spaces at the ends, keeps the ones inside', () => {
    expect(typedLines('  Riya')).toEqual(['␣␣Riya']);
    expect(typedLines('masala chai ')).toEqual(['masala chai␣']);
    expect(typedLines('  ')).toEqual(['␣␣']);
  });
});
