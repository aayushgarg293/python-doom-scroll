import { fitCodeSize } from '../CodeBlock';

describe('code that fits a narrow phone', () => {
  it('keeps the usual size when every line fits', () => {
    expect(fitCodeSize(['const bill = 45;'], 360)).toBeNull();
  });

  it('shrinks so a 34-character line fits a 360px phone, never below 14', () => {
    expect(fitCodeSize(["  document.querySelector('#menu');"], 360)).toEqual({ fontSize: 14, lineHeight: 22 });
    expect(fitCodeSize(["  document.querySelector('#menu');"], 360, true)).toEqual({ fontSize: 14, lineHeight: 21 });
    expect(fitCodeSize(['x'.repeat(60)], 360)?.fontSize).toBe(14);
    expect(fitCodeSize(["  document.querySelector('#menu');"], 480)).toBeNull();
  });
});
