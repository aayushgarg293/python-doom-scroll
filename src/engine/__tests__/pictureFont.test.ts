import { pictureFont } from '../../components/CodeBlock';

const code = { fontSize: 17, lineHeight: 27 };

describe('pictureFont', () => {
  it('keeps the code font when the picture already fits', () => {
    expect(pictureFont(20, 320, code)).toBeUndefined();
  });

  it('waits until the box has been measured', () => {
    expect(pictureFont(34, 0, code)).toBeUndefined();
  });

  it('shrinks a 34-letter line to fit a box on a narrow phone', () => {
    const fit = pictureFont(34, 312, code)!;
    // 312 wide less a 2px border and 14px padding each side leaves 280 for the letters.
    expect(34 * fit.fontSize * 0.6).toBeLessThanOrEqual(280);
    expect(fit.fontSize).toBeGreaterThan(13);
    expect(fit.lineHeight).toBe(Math.round((fit.fontSize * 27) / 17));
  });

  it('never goes below 12px', () => {
    expect(pictureFont(80, 312, code)!.fontSize).toBe(12);
  });
});
