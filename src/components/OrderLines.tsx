import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { shuffledLines } from '../engine/answer';
import { codeTokens, showTabs } from '../engine/highlight';
import type { Card } from '../engine/types';
import { fonts, ink, type Skin } from '../theme';
import { OutputBlock } from './CodeBlock';
import { usePackLook } from './PackContext';

interface Props {
  card: Card;
  skin: Skin;
  language?: string;
  /** The pack's prompt ("$ "), drawn before each line. */
  prompt?: string;
  /** The program as the reader put it together, once answered. */
  chosen?: string;
  onAnswer: (program: string) => void;
  compact?: boolean;
  /** The margin note, placed under the program like on other cards. */
  note?: React.ReactNode;
}

const RIGHT_ROW = 'rgba(52,211,153,0.30)';
const WRONG_ROW = 'rgba(255,90,79,0.30)';

/**
 * Put the lines in order: an empty program with one slot per line, and the
 * lines jumbled below it. Tap a line to put it in the next slot; tap the last
 * placed line to take it back. Filling the last slot answers. Slots and tiles
 * keep their places throughout (a used tile only fades), so nothing jumps.
 */
export function OrderLines({ card, skin, language, prompt, chosen, onAnswer, compact, note }: Props) {
  const { words } = usePackLook();
  const c = skin.code;
  const pixel = skin.name === 'arcade';
  const right = (card.code ?? '').split('\n');
  const pool = shuffledLines(card);
  const [picked, setPicked] = useState<number[]>([]);
  const answered = chosen !== undefined;
  const slots: (string | undefined)[] = answered
    ? chosen.split('\n')
    : right.map((_, i) => (picked[i] !== undefined ? pool[picked[i]!] : undefined));
  const used = new Set(answered ? pool.map((_, k) => k) : picked);
  const wrong = answered && chosen !== card.code;

  const place = (k: number) => {
    const next = [...picked, k];
    setPicked(next);
    if (next.length === pool.length) onAnswer(next.map((i) => pool[i]).join('\n'));
  };

  const codeLine = (line: string) => (
    <Text style={[styles.code, { color: c.text }, compact && styles.codeCompact]}>
      {codeTokens(line, language, prompt).map((t, j) => (
        <Text key={j} style={{ color: c.colors[t.kind], fontStyle: t.kind === 'comment' && !t.prompt ? 'italic' : 'normal' }}>
          {t.text}
        </Text>
      ))}
      {line === '' ? ' ' : null}
    </Text>
  );

  return (
    <View>
      <View
        style={[
          styles.box,
          { backgroundColor: c.bg },
          c.border ? { borderWidth: 2, borderColor: c.border, borderRadius: 4 } : null,
          compact && styles.boxCompact,
        ]}
      >
        {slots.map((line, i) => {
          const last = !answered && line !== undefined && i === picked.length - 1;
          return (
            <Pressable
              key={i}
              disabled={!last}
              onPress={() => setPicked(picked.slice(0, -1))}
              accessibilityRole={last ? 'button' : undefined}
              accessibilityLabel={line === undefined ? `Empty line ${i + 1}` : `Line ${i + 1}: ${line}${last ? ', tap to take it back' : ''}`}
              style={[
                styles.row,
                compact && styles.rowCompact,
                answered && { backgroundColor: line === right[i] ? RIGHT_ROW : WRONG_ROW },
              ]}
            >
              <Text style={[styles.number, { color: c.colors.comment }]}>{i + 1}</Text>
              {line !== undefined ? (
                <View style={styles.lineWrap}>{codeLine(line)}</View>
              ) : (
                <View style={[styles.empty, { borderColor: c.colors.comment }]} />
              )}
            </Pressable>
          );
        })}
      </View>
      {note}

      {!answered ? (
        <Text style={[styles.hint, { color: skin.inkSoft }, pixel && styles.hintPixel]}>
          {pixel ? 'TAP THE LINES IN ORDER ↓' : picked.length ? 'tap the last line to take it back' : 'tap the lines in the order they run ↓'}
        </Text>
      ) : null}

      <View style={styles.pool}>
        {pool.map((line, k) => (
          <Pressable
            key={k}
            disabled={answered || used.has(k)}
            onPress={() => place(k)}
            accessibilityRole="button"
            accessibilityLabel={`Code line: ${line.trim()}`}
            style={({ pressed }) => [
              styles.tile,
              pixel
                ? { backgroundColor: '#07070C', borderColor: '#39FF88' }
                : { backgroundColor: '#FFF4E4', borderColor: ink, boxShadow: `3px 3px 0px ${ink}` },
              used.has(k) && styles.usedTile,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.tileText, { color: pixel ? '#C9FFE0' : ink }, compact && styles.tileTextCompact]}>{showTabs(line)}</Text>
          </Pressable>
        ))}
      </View>

      {answered ? (
        <View>
          {wrong ? (
            <View style={[styles.rightOrder, { backgroundColor: c.bg, borderLeftColor: pixel ? '#39FF88' : '#34D399' }]}>
              <Text style={[styles.rightLabel, { color: c.colors.comment }]}>THE RIGHT ORDER</Text>
              {right.map((line, i) => (
                <View key={i} style={styles.rightRow}>
                  <Text style={[styles.number, { color: c.colors.comment }]}>{i + 1}</Text>
                  {codeLine(line)}
                </View>
              ))}
            </View>
          ) : null}
          <OutputBlock label={words.orderOutput} output={card.output} error={card.error} skin={skin} compact={compact} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 16, paddingVertical: 8 },
  boxCompact: { paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10, paddingRight: 12, minHeight: 34 },
  rowCompact: { minHeight: 30 },
  number: { fontFamily: fonts.mono, fontSize: 13, width: 22, opacity: 0.8 },
  lineWrap: { flex: 1 },
  empty: { flex: 1, height: 18, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 6, opacity: 0.5 },
  code: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 24 },
  codeCompact: { fontSize: 13, lineHeight: 20 },
  hint: { fontFamily: fonts.hand, fontSize: 17, marginTop: 12 },
  hintPixel: { fontFamily: fonts.pixel, fontSize: 10, lineHeight: 18 },
  pool: { marginTop: 10, gap: 8 },
  tile: { borderWidth: 2.5, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  usedTile: { opacity: 0.2 },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }], boxShadow: 'none' },
  tileText: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 22 },
  tileTextCompact: { fontSize: 13, lineHeight: 19 },
  rightOrder: { marginTop: 14, borderRadius: 12, borderLeftWidth: 6, paddingVertical: 8, paddingRight: 14 },
  rightLabel: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginLeft: 10, marginBottom: 2 },
  rightRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10 },
});
