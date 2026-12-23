import { along, chartHeight, legendOf, niceScale, niceStep, tickText, xLayout, yScale, type Chart } from '../chart';

describe('chart maths', () => {
  it('picks round steps', () => {
    expect(niceStep(35, 4)).toBe(10);
    expect(niceStep(9, 4)).toBe(2.5);
    expect(niceStep(0.4, 4)).toBe(0.1);
  });

  it('widens a range out to whole steps', () => {
    expect(niceScale(0, 35)).toEqual({ lo: 0, hi: 40, ticks: [0, 10, 20, 30, 40] });
    expect(niceScale(14, 36).ticks).toEqual([10, 20, 30, 40]);
  });

  it('keeps a set range exactly', () => {
    const s = niceScale(95, 105, 4, false);
    expect([s.lo, s.hi]).toEqual([95, 105]);
    expect(s.ticks).toEqual([95, 97.5, 100, 102.5, 105]);
  });

  it('stands bars on zero, but lets a line float', () => {
    const bars: Chart = { marks: [{ kind: 'bar', x: ['a', 'b'], y: [100, 103] }] };
    expect(yScale(bars).lo).toBe(0);
    const line: Chart = { marks: [{ kind: 'line', x: [1, 2], y: [100, 103] }] };
    expect(yScale(line).lo).toBeGreaterThan(90);
  });

  it('lets ylim win, as in Matplotlib', () => {
    const chart: Chart = { ylim: [95, 105], marks: [{ kind: 'bar', x: ['a', 'b'], y: [100, 103] }] };
    expect([yScale(chart).lo, yScale(chart).hi]).toEqual([95, 105]);
  });

  it('puts text categories in bands, in the order first seen', () => {
    const chart: Chart = {
      marks: [
        { kind: 'line', x: ['Mon', 'Tue'], y: [1, 2] },
        { kind: 'line', x: ['Tue', 'Wed'], y: [1, 2] },
      ],
    };
    expect(xLayout(chart)).toEqual({ kind: 'band', categories: ['Mon', 'Tue', 'Wed'] });
  });

  it('gives numbers and histograms a scale', () => {
    const hist: Chart = { marks: [{ kind: 'hist', x: [7, 32, 57, 82], y: [3, 2, 2] }] };
    const layout = xLayout(hist);
    expect(layout.kind).toBe('linear');
    if (layout.kind === 'linear') expect([layout.lo, layout.hi, layout.ticks]).toEqual([7, 82, [7, 32, 57, 82]]);
  });

  it('writes ticks plainly', () => {
    expect(tickText(20)).toBe('20');
    expect(tickText(97.5)).toBe('97.5');
    expect(tickText(0.30000000000000004)).toBe('0.3');
    expect(tickText(25000)).toBe('25k');
    expect(along(5, { lo: 0, hi: 10 })).toBe(0.5);
  });

  it('lists only labelled marks in the legend, and grows to fit it', () => {
    const chart: Chart = {
      title: 'Cups',
      marks: [
        { kind: 'line', x: [1, 2], y: [1, 2], label: 'chai' },
        { kind: 'line', x: [1, 2], y: [2, 3] },
      ],
    };
    expect(legendOf(chart)).toEqual([{ label: 'chai', index: 0, kind: 'line' }]);
    expect(chartHeight(chart, false)).toBeGreaterThan(chartHeight({ marks: chart.marks.map(({ label: _l, ...m }) => m) }, false));
  });
});
