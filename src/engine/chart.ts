/**
 * A chart a card's code draws with Matplotlib (or pandas' .plot), as the
 * checker read it back from a real run (scripts/chartcheck.py). The app draws
 * it itself, in the card's style; this file holds the maths, ChartBlock the look.
 */
export type ChartKind = 'line' | 'bar' | 'scatter' | 'hist';

export interface ChartMark {
  kind: ChartKind;
  /** One x per y; text for categories. A histogram's x holds its bins' edges, one more than its counts. */
  x: (string | number)[];
  y: number[];
  /** Shown in a legend, when the code made one. */
  label?: string;
}

export interface Chart {
  title?: string;
  /** The axis names, when the code set them. */
  x?: string;
  y?: string;
  /** [bottom, top] when the code set the y-range itself (plt.ylim). */
  ylim?: [number, number];
  marks: ChartMark[];
}

export interface Scale {
  lo: number;
  hi: number;
  ticks: number[];
}

export type XLayout = { kind: 'band'; categories: string[] } | ({ kind: 'linear' } & Scale);

/** A round step near span / count: 1, 2, 2.5 or 5 times a power of ten. */
export function niceStep(span: number, count: number): number {
  const raw = span / Math.max(1, count);
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = raw / power;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * power;
}

/** Ticks every round step from lo to hi, widening the range out to whole steps when `widen`. */
export function niceScale(lo: number, hi: number, count = 4, widen = true): Scale {
  if (hi < lo) [lo, hi] = [hi, lo];
  if (hi === lo) {
    const pad = Math.abs(lo) > 0 ? Math.abs(lo) / 2 : 1;
    lo -= pad;
    hi += pad;
  }
  const step = niceStep(hi - lo, count);
  const first = widen ? Math.floor(lo / step + 1e-9) * step : Math.ceil(lo / step - 1e-9) * step;
  const last = widen ? Math.ceil(hi / step - 1e-9) * step : Math.floor(hi / step + 1e-9) * step;
  const ticks: number[] = [];
  for (let t = first; t <= last + step / 1000 && ticks.length < 12; t += step) ticks.push(Number(t.toFixed(10)));
  return widen ? { lo: first, hi: last, ticks } : { lo, hi, ticks };
}

/** Bars and histograms stand on 0, so 0 is always in their range. A set ylim wins, as in Matplotlib. */
export function yScale(chart: Chart): Scale {
  if (chart.ylim) return niceScale(chart.ylim[0], chart.ylim[1], 4, false);
  const ys = chart.marks.flatMap((m) => m.y).filter((v) => Number.isFinite(v));
  let lo = ys.length ? Math.min(...ys) : 0;
  let hi = ys.length ? Math.max(...ys) : 1;
  if (chart.marks.some((m) => m.kind === 'bar' || m.kind === 'hist')) {
    lo = Math.min(0, lo);
    hi = Math.max(0, hi);
  }
  return niceScale(lo, hi);
}

/** Text categories (or any bar chart) sit in even bands, in the order first seen; numbers get a scale. */
export function xLayout(chart: Chart): XLayout {
  const banded = chart.marks.some((m) => m.kind === 'bar' || m.x.some((v) => typeof v === 'string'));
  if (banded) {
    const categories: string[] = [];
    for (const m of chart.marks) {
      if (m.kind === 'hist') continue;
      for (const v of m.x) if (!categories.includes(String(v))) categories.push(String(v));
    }
    return { kind: 'band', categories };
  }
  const xs = chart.marks.flatMap((m) => m.x).filter((v): v is number => typeof v === 'number');
  const lo = xs.length ? Math.min(...xs) : 0;
  const hi = xs.length ? Math.max(...xs) : 1;
  const hist = chart.marks.every((m) => m.kind === 'hist');
  if (hist) {
    // A few bins read best with their own edges as the ticks: 30, 50, 70, 90.
    const edges = chart.marks.length === 1 ? chart.marks[0]!.x.filter((v): v is number => typeof v === 'number') : [];
    if (edges.length >= 2 && edges.length <= 7) return { kind: 'linear', lo, hi, ticks: edges };
    return { kind: 'linear', ...niceScale(lo, hi, 5, false) };
  }
  const pad = (hi - lo || 1) * 0.06;
  return { kind: 'linear', ...niceScale(lo - pad, hi + pad, 5, false) };
}

/** A tick's text: whole numbers plain, others to at most 2 places, thousands as 1.5k past 10,000. */
export function tickText(n: number): string {
  if (Math.abs(n) >= 10000) return `${Number((n / 1000).toFixed(1))}k`;
  return String(Number(n.toFixed(2)));
}

/** Where along 0..1 a value sits in a scale. */
export function along(v: number, s: { lo: number; hi: number }): number {
  return s.hi === s.lo ? 0.5 : (v - s.lo) / (s.hi - s.lo);
}

/** Marks with a label, for the legend. */
export function legendOf(chart: Chart): { label: string; index: number; kind: ChartKind }[] {
  return chart.marks.flatMap((m, index) => (m.label ? [{ label: m.label, index, kind: m.kind }] : []));
}

export const CHART_PLOT_HEIGHT = 170;
export const CHART_PLOT_HEIGHT_COMPACT = 140;
/** On quiz and true/false cards the chart sits above the answers, so it's drawn smaller. */
export const CHART_PLOT_HEIGHT_SMALL = 105;

/** Roughly how tall the chart block is, so a card can leave room for one that shows after an answer. */
export function chartHeight(chart: Chart, compact: boolean): number {
  const plot = compact ? CHART_PLOT_HEIGHT_COMPACT : CHART_PLOT_HEIGHT;
  const title = chart.title ? (compact ? 24 : 28) : 0;
  const legend = legendOf(chart).length ? 24 : 0;
  const yName = chart.y ? 18 : 0;
  const xName = chart.x ? 20 : 0;
  return (compact ? 10 : 14) + 18 + title + legend + yName + plot + 20 + xName + (compact ? 10 : 14);
}
