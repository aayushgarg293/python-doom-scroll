import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View, type HostInstance } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { tokenizeLine } from '../engine/highlight';
import { describeMemory, isKeyed, memoryCell, namesByObject, type MemoryBox, type MemoryPicture } from '../engine/memory';
import { fonts, type Skin } from '../theme';

interface Props {
  picture: MemoryPicture;
  skin: Skin;
  language?: string;
  compact?: boolean;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const CHAR = 9; // JetBrains Mono at 15px

/**
 * What memory holds when the code ends, the way you'd draw it on paper: names on the left, an arrow from
 * each to its object, objects as boxes. Two names on one list share one box. A container's arrow to
 * another object leaves from a dot and loops round the right side.
 */
export function MemoryBlock({ picture, skin, language, compact }: Props) {
  const c = skin.code;
  const look =
    skin.name === 'arcade'
      ? { arrow: '#39FF88', edge: 'rgba(201,255,224,0.45)', label: '> MEMORY' }
      : skin.name === 'zine'
        ? { arrow: '#C8372D', edge: 'rgba(31,26,22,0.5)', label: 'In memory' }
        : { arrow: '#FFB547', edge: 'rgba(246,235,214,0.45)', label: 'IN MEMORY' };
  const byObject = namesByObject(picture);
  const nameWidth = Math.min(130, Math.max(36, Math.max(...Object.keys(picture.names).map((n) => n.length)) * CHAR + 6));

  const root = useRef<HostInstance>(null);
  const parts = useRef(new Map<string, HostInstance | null>());
  const [rects, setRects] = useState<Record<string, Rect>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const keep = (key: string) => (node: HostInstance | null) => {
    parts.current.set(key, node);
  };

  const measure = useCallback(() => {
    const base = root.current;
    if (!base) return;
    const found: Record<string, Rect> = {};
    const nodes = [...parts.current.entries()].filter((e): e is [string, HostInstance] => !!e[1]);
    let left = nodes.length;
    const done = () => {
      left -= 1;
      if (left <= 0) setRects(found);
    };
    for (const [key, node] of nodes) {
      node.measureLayout(
        base,
        (x, y, w, h) => {
          found[key] = { x, y, w, h };
          done();
        },
        done,
      );
    }
  }, []);

  const value = (text: string) =>
    tokenizeLine(text, language).map((t, j) => (
      <Text key={j} style={{ color: c.colors[t.kind] }}>
        {t.text}
      </Text>
    ));

  const cellText = [styles.cellText, compact && styles.cellTextCompact];
  const dot = (key: string) => (
    <View ref={keep(key)} collapsable={false} style={[styles.dot, { backgroundColor: look.arrow }]} />
  );

  const drawBox = (box: MemoryBox, n: number) => {
    const keyed = isKeyed(box);
    const edge = { borderColor: look.edge };
    return (
      <View ref={keep(`box:${n}`)} collapsable={false} style={styles.boxWrap}>
        <Text style={[styles.type, { color: c.colors.comment }]}>{box.type}</Text>
        {box.items === undefined ? (
          <View style={[styles.cells, edge]}>
            <View style={[styles.cell, compact && styles.cellCompact]}>
              <Text style={cellText}>{value(box.value || '…')}</Text>
            </View>
          </View>
        ) : box.items.length === 0 ? (
          <View style={[styles.cells, edge]}>
            <View style={[styles.cell, compact && styles.cellCompact]}>
              {/* An object of the card's own class with no attributes is just a box; an empty list or dict says so. */}
              <Text style={[cellText, { color: c.colors.comment }]}>{keyed && box.type !== 'dict' ? ' ' : 'empty'}</Text>
            </View>
          </View>
        ) : keyed ? (
          <View style={[styles.cells, styles.keyed, edge]}>
            {box.items.map((item, i) => {
              const cell = memoryCell(item, true);
              return (
                <View key={i} style={[styles.keyRow, i > 0 && styles.rowLine, i > 0 && edge]}>
                  <View style={[styles.cell, styles.keyCell, edge, compact && styles.cellCompact]}>
                    <Text style={cellText}>{value(cell.key ?? '')}</Text>
                  </View>
                  <View style={[styles.cell, compact && styles.cellCompact]}>
                    {cell.ref ? dot(`ref:${n}:${i}`) : <Text style={cellText}>{value(cell.text ?? '')}</Text>}
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={[styles.cells, styles.row, edge]}>
            {box.items.map((item, i) => {
              const cell = memoryCell(item, false);
              return (
                <View key={i} style={[styles.cell, styles.listCell, i > 0 && styles.cellLine, i > 0 && edge, compact && styles.cellCompact]}>
                  {box.type !== 'set' && box.type !== 'frozenset' ? (
                    <Text style={[styles.index, { color: c.colors.comment }]}>{i}</Text>
                  ) : null}
                  {cell.ref ? dot(`ref:${n}:${i}`) : <Text style={cellText}>{value(cell.text ?? '')}</Text>}
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  // Arrows, once every part has been measured.
  const arrows: { d: string; head: string }[] = [];
  const boxRects = picture.objects.map((_, i) => rects[`box:${i + 1}`]);
  if (boxRects.every(Boolean)) {
    const rail = Math.max(...boxRects.map((r) => r!.x + r!.w)) + 12;
    let lane = 0; // each arrow out of a container gets its own lane, so parallel arrows stay apart
    const entry = (r: Rect) => r.y + 16 + Math.min(14, (r.h - 16) / 2); // just below the type label
    for (const [name, n] of Object.entries(picture.names)) {
      const from = rects[`name:${name}`];
      const to = boxRects[n - 1];
      if (!from || !to) continue;
      const x1 = from.x + from.w + 4;
      const y1 = from.y + from.h / 2;
      const x2 = to.x - 3;
      const y2 = entry(to);
      const bend = (x2 - x1) / 2;
      arrows.push({ d: `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`, head: `M${x2 - 7},${y2 - 4.5} L${x2},${y2} L${x2 - 7},${y2 + 4.5}` });
    }
    picture.objects.forEach((box, i) => {
      box.items?.forEach((item, j) => {
        const cell = memoryCell(item, false);
        const from = rects[`ref:${i + 1}:${j}`];
        const to = cell.ref ? boxRects[cell.ref - 1] : undefined;
        if (!from || !to) return;
        const x1 = from.x + from.w / 2;
        const y1 = from.y + from.h / 2;
        const x2 = to.x + to.w + 3;
        const y2 = entry(to) + Math.min(lane, 2) * 4;
        const out = rail + Math.min(lane, 3) * 7;
        lane += 1;
        arrows.push({ d: `M${x1},${y1} C${out},${y1} ${out},${y2} ${x2},${y2}`, head: `M${x2 + 7},${y2 - 4.5} L${x2},${y2} L${x2 + 7},${y2 + 4.5}` });
      });
    });
  }

  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: c.bg },
        c.border ? { borderWidth: 2, borderColor: c.border, borderRadius: 4 } : null,
        c.paper ? styles.paper : null,
        compact && styles.wrapCompact,
      ]}
      accessible
      accessibilityLabel={describeMemory(picture)}
    >
      <Text
        style={[
          styles.label,
          { color: look.arrow },
          skin.name === 'zine' ? { fontFamily: fonts.hand, fontSize: 15, letterSpacing: 0 } : null,
        ]}
      >
        {look.label}
      </Text>
      <View
        ref={root}
        collapsable={false}
        style={styles.rows}
        onLayout={(e) => {
          setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
          requestAnimationFrame(measure);
        }}
      >
        {picture.objects.map((box, i) => (
          <View key={i} style={[styles.objectRow, compact && styles.objectRowCompact]}>
            <View style={[styles.names, { width: nameWidth }]}>
              {(byObject.get(i + 1) ?? []).map((name) => (
                <Text key={name} ref={keep(`name:${name}`)} style={[styles.name, { color: c.text }, compact && styles.nameCompact]}>
                  {name}
                </Text>
              ))}
            </View>
            {drawBox(box, i + 1)}
          </View>
        ))}
        {size.w > 0 ? (
          <Svg pointerEvents="none" width={size.w} height={size.h} style={StyleSheet.absoluteFill}>
            {arrows.map((a, i) => (
              <Path key={`l${i}`} d={a.d} stroke={look.arrow} strokeWidth={2} fill="none" strokeLinecap="round" />
            ))}
            {arrows.map((a, i) => (
              <Path key={`h${i}`} d={a.head} stroke={look.arrow} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </Svg>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 14, borderRadius: 14, paddingLeft: 12, paddingRight: 26, paddingTop: 10, paddingBottom: 12 },
  wrapCompact: { marginTop: 10, paddingTop: 8, paddingBottom: 10 },
  paper: { borderRadius: 4, boxShadow: '0 8px 16px rgba(60,40,10,0.16)' },
  label: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 6 },
  rows: { position: 'relative' },
  objectRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  objectRowCompact: { marginTop: 8 },
  names: { alignItems: 'flex-end', marginRight: 26, gap: 4 },
  name: { fontFamily: fonts.monoBold, fontSize: 15, lineHeight: 22 },
  nameCompact: { fontSize: 13, lineHeight: 19 },
  boxWrap: { flexShrink: 1, alignItems: 'flex-start' },
  type: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 15, marginBottom: 1 },
  cells: { borderWidth: 1.5, borderRadius: 6, overflow: 'hidden' },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  keyed: { flexDirection: 'column' },
  keyRow: { flexDirection: 'row', alignItems: 'stretch' },
  rowLine: { borderTopWidth: 1 },
  cell: { minWidth: 26, paddingHorizontal: 6, paddingVertical: 4, alignItems: 'center', justifyContent: 'center' },
  cellCompact: { paddingVertical: 3, paddingHorizontal: 6 },
  listCell: { paddingTop: 1 },
  cellLine: { borderLeftWidth: 1 },
  keyCell: { borderRightWidth: 1, alignItems: 'flex-start' },
  index: { fontFamily: fonts.mono, fontSize: 9, lineHeight: 11, alignSelf: 'flex-start' },
  cellText: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 21 },
  cellTextCompact: { fontSize: 13, lineHeight: 18 },
  dot: { width: 9, height: 9, borderRadius: 5, marginVertical: 5.5 },
});
