import { useEffect, useId, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from 'react-native-svg';

import {
  along,
  CHART_PLOT_HEIGHT,
  CHART_PLOT_HEIGHT_COMPACT,
  CHART_PLOT_HEIGHT_SMALL,
  legendOf,
  tickText,
  xLayout,
  yScale,
  type Chart,
  type ChartMark,
} from '../engine/chart';
import { fonts, ink, paletteHex, type Skin } from '../theme';

interface Props {
  chart: Chart;
  skin: Skin;
  compact?: boolean;
  /** Draw the lines in when this turns true (the card came on screen). */
  play?: boolean;
  /** Shown in place of "CHART", e.g. "WHAT IT DRAWS" on a bug card. */
  label?: string;
  /** Smaller, with no label: on cards whose answers sit below the chart. */
  small?: boolean;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Look {
  panel: string;
  border: string;
  shadow?: string;
  text: string;
  soft: string;
  grid: string;
  series: string[];
  label: string;
}

function lookFor(skin: Skin): Look {
  if (skin.name === 'arcade') {
    return {
      panel: '#07070C',
      border: '#39FF88',
      text: '#C9FFE0',
      soft: 'rgba(201,255,224,0.6)',
      grid: 'rgba(57,255,136,0.16)',
      series: ['#39FF88', '#FF4FD8', '#38E8FF'],
      label: '> CHART',
    };
  }
  if (skin.name === 'zine') {
    return {
      panel: '#FFF9EA',
      border: '#1F1A16',
      text: '#1F1A16',
      soft: 'rgba(31,26,22,0.6)',
      grid: 'rgba(31,26,22,0.12)',
      series: ['#C8372D', paletteHex('neel'), paletteHex('peacock')],
      label: 'The chart',
    };
  }
  return {
    panel: '#FFF4E4',
    border: ink,
    shadow: ink,
    text: ink,
    soft: 'rgba(28,20,16,0.62)',
    grid: 'rgba(28,20,16,0.12)',
    series: [paletteHex('sindoor'), paletteHex('neel'), paletteHex('peacock')],
    label: 'CHART',
  };
}

const PAD_LEFT_CHAR = 7; // tick labels: JetBrains Mono at 11px

/**
 * The chart a card's code draws, drawn by the app from the numbers Matplotlib really built (read back by
 * scripts/chartcheck.py): hard-shadow bars, a line that draws itself in, dots, histogram blocks.
 */
export function ChartBlock({ chart, skin, compact, play = true, label, small }: Props) {
  const look = lookFor(skin);
  const [width, setWidth] = useState(0);
  const plotH = small ? CHART_PLOT_HEIGHT_SMALL : compact ? CHART_PLOT_HEIGHT_COMPACT : CHART_PLOT_HEIGHT;
  const y = yScale(chart);
  const x = xLayout(chart);
  const yTicks = y.ticks.map(tickText);
  const left = Math.max(...yTicks.map((t) => t.length)) * PAD_LEFT_CHAR + 10;
  const right = 8;
  const plotW = Math.max(40, width - left - right);
  const top = 6;
  const svgH = top + plotH + 2;

  const py = (v: number) => top + plotH - along(v, y) * plotH;
  const band = x.kind === 'band' ? plotW / Math.max(1, x.categories.length) : 0;
  const px = (v: string | number) =>
    x.kind === 'band' ? left + band * (x.categories.indexOf(String(v)) + 0.5) : left + along(Number(v), x) * plotW;
  const xTicks: { at: number; text: string }[] =
    x.kind === 'band'
      ? x.categories.map((c) => ({ at: px(c), text: c }))
      : x.ticks.map((t) => ({ at: px(t), text: tickText(t) }));
  const tickFont = x.kind === 'band' && band < 44 ? 9 : 11;
  const bars = chart.marks.filter((m) => m.kind === 'bar');
  const legend = legendOf(chart);
  const clipId = `plot${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!play) return;
    const anim = Animated.timing(progress, { toValue: 1, duration: 900, delay: 150, easing: Easing.out(Easing.quad), useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [play, progress]);

  const mark = (m: ChartMark, i: number) => {
    const color = look.series[i % look.series.length]!;
    const base = py(Math.max(y.lo, Math.min(y.hi, 0)));
    if (m.kind === 'bar') {
      const slot = bars.indexOf(m);
      const w = (band * 0.7) / bars.length;
      return m.x.map((v, j) => {
        const x0 = px(v) - (band * 0.7) / 2 + slot * w;
        const yTop = py(m.y[j]!);
        const yA = Math.min(yTop, base);
        const h = Math.abs(base - yTop);
        return (
          <G key={`${i}-${j}`}>
            {look.shadow ? <Rect x={x0 + 3} y={yA + 3} width={w - 2} height={h} fill={look.shadow} /> : null}
            <Rect x={x0} y={yA} width={w - 2} height={h} fill={color} stroke={look.border} strokeWidth={1.5} />
          </G>
        );
      });
    }
    if (m.kind === 'hist') {
      return m.y.map((count, j) => {
        const x0 = px(m.x[j] as number);
        const x1 = px(m.x[j + 1] as number);
        const yTop = py(count);
        return (
          <G key={`${i}-${j}`}>
            {look.shadow ? <Rect x={x0 + 3} y={yTop + 3} width={Math.max(0, x1 - x0)} height={Math.max(0, base - yTop)} fill={look.shadow} /> : null}
            <Rect x={x0} y={yTop} width={Math.max(0, x1 - x0)} height={Math.max(0, base - yTop)} fill={color} stroke={look.border} strokeWidth={1.5} />
          </G>
        );
      });
    }
    const points = m.x.map((v, j) => [px(v), py(m.y[j]!)] as const);
    if (m.kind === 'scatter') {
      return points.map(([cx, cy], j) => (
        <Circle key={`${i}-${j}`} cx={cx} cy={cy} r={5.5} fill={color} stroke={look.border} strokeWidth={1.5} />
      ));
    }
    const d = points.map(([a, b], j) => `${j ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ');
    const length = points.reduce((sum, [a, b], j) => (j ? sum + Math.hypot(a - points[j - 1]![0], b - points[j - 1]![1]) : 0), 0) + 1;
    return (
      <G key={i}>
        <AnimatedPath
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[length, length]}
          strokeDashoffset={progress.interpolate({ inputRange: [0, 1], outputRange: [length, 0] })}
        />
        {points.map(([cx, cy], j) => (
          <Circle key={j} cx={cx} cy={cy} r={3.5} fill={color} stroke={look.border} strokeWidth={1.2} />
        ))}
      </G>
    );
  };

  return (
    <View
      style={[
        styles.wrap,
        (compact || small) && styles.wrapCompact,
        { backgroundColor: look.panel, borderColor: look.border },
        look.shadow ? { boxShadow: `4px 4px 0px ${look.shadow}` } : null,
      ]}
      accessible
      accessibilityLabel={describeChart(chart)}
    >
      {small ? null : <Text style={[styles.label, { color: look.soft }, skin.name === 'arcade' && styles.labelPixel]}>{label ?? look.label}</Text>}
      {chart.title ? <Text style={[styles.title, { color: look.text }, compact && styles.titleCompact]}>{chart.title}</Text> : null}
      {legend.length ? (
        <View style={styles.legend}>
          {legend.map((l) => (
            <View key={l.index} style={styles.legendItem}>
              <View
                style={[
                  l.kind === 'line' ? styles.swatchLine : styles.swatch,
                  { backgroundColor: look.series[l.index % look.series.length], borderColor: look.border },
                ]}
              />
              <Text style={[styles.legendText, { color: look.text }]}>{l.label}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {chart.y ? <Text style={[styles.axisName, { color: look.text }]}>{chart.y} ↑</Text> : null}
      <View style={{ height: svgH }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <>
            <Svg width={width} height={svgH}>
              <Defs>
                <ClipPath id={clipId}>
                  <Rect x={left} y={top} width={plotW + 4} height={plotH} />
                </ClipPath>
              </Defs>
              {y.ticks.map((t) => (
                <Line key={t} x1={left} x2={left + plotW} y1={py(t)} y2={py(t)} stroke={look.grid} strokeWidth={1} />
              ))}
              <G clipPath={`url(#${clipId})`}>{chart.marks.map(mark)}</G>
              <Line x1={left} x2={left} y1={top} y2={top + plotH} stroke={look.text} strokeWidth={2} strokeLinecap="round" />
              <Line x1={left} x2={left + plotW} y1={top + plotH} y2={top + plotH} stroke={look.text} strokeWidth={2} strokeLinecap="round" />
            </Svg>
            {y.ticks.map((t, i) => (
              <Text key={t} style={[styles.tick, styles.yTick, { color: look.soft, top: py(t) - 8, width: left - 8 }]}>
                {yTicks[i]}
              </Text>
            ))}
          </>
        ) : null}
      </View>
      <View style={styles.xTicks}>
        {width > 0
          ? xTicks.map((t, i) => (
              <Text
                key={i}
                numberOfLines={1}
                style={[styles.tick, { color: look.soft, fontSize: tickFont, left: t.at - 30, width: 60, textAlign: 'center' }]}
              >
                {t.text}
              </Text>
            ))
          : null}
      </View>
      {chart.x ? <Text style={[styles.axisName, styles.xName, { color: look.text }]}>{chart.x} →</Text> : null}
    </View>
  );
}

/** What a screen reader says: the title, then each mark's points. */
export function describeChart(chart: Chart): string {
  const parts = chart.marks.map((m) => {
    const what = m.kind === 'hist' ? 'histogram' : `${m.kind} chart`;
    const points = m.kind === 'hist' ? m.y.map((c, i) => `${m.x[i]} to ${m.x[i + 1]}: ${c}`) : m.x.map((v, i) => `${v}: ${m.y[i]}`);
    return `${m.label ? `${m.label}, ` : ''}${what}, ${points.join(', ')}`;
  });
  return [chart.title, ...parts].filter(Boolean).join('. ');
}

const styles = StyleSheet.create({
  wrap: { marginTop: 14, borderRadius: 14, borderWidth: 2, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 },
  wrapCompact: { marginTop: 10, paddingTop: 8, paddingBottom: 10 },
  label: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 2 },
  labelPixel: { fontFamily: fonts.pixel, fontSize: 9, letterSpacing: 0 },
  title: { fontFamily: fonts.hand, fontSize: 19, lineHeight: 26 },
  titleCompact: { fontSize: 17, lineHeight: 23 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 2, marginBottom: 2 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderWidth: 1.5 },
  swatchLine: { width: 18, height: 4, borderRadius: 2 },
  legendText: { fontFamily: fonts.mono, fontSize: 13 },
  axisName: { fontFamily: fonts.hand, fontSize: 14, lineHeight: 18 },
  xName: { textAlign: 'right' },
  tick: { position: 'absolute', fontFamily: fonts.mono, fontSize: 11, lineHeight: 16 },
  yTick: { left: 0, textAlign: 'right' },
  xTicks: { height: 20, position: 'relative' },
});
