import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { bugLine } from '../engine/answer';
import { tokenizeLine } from '../engine/highlight';
import { actionsText, isBrowserCard } from '../engine/page';
import { typedLines } from '../engine/typed';
import type { Card } from '../engine/types';
import { fonts, type Skin } from '../theme';
import { ChartBlock } from './ChartBlock';
import { MypyBlock, OutputBlock, PageBlock, PytestBlock, TracebackBlock } from './CodeBlock';
import { MemoryBlock } from './MemoryBlock';

interface Props {
  card: Card;
  skin: Skin;
  language?: string;
  /** The tapped line number ("3"), once answered. */
  chosen?: string;
  onAnswer: (line: string) => void;
  compact?: boolean;
  /** The margin note, placed under the code like on other cards. */
  note?: React.ReactNode;
  /** The card is on screen (a chart's line draws itself in then). */
  active?: boolean;
}

const RIGHT_ROW = 'rgba(52,211,153,0.30)';
const WRONG_ROW = 'rgba(255,90,79,0.30)';

/**
 * Spot the bug: numbered code lines you tap, what goes wrong when it runs,
 * and after an answer, the fixed line. Answering only adds things below the
 * code; the lines themselves never move.
 */
export function BugCode({ card, skin, language, chosen, onAnswer, compact, note, active }: Props) {
  const c = skin.code;
  const broken = bugLine(card);
  const answered = chosen !== undefined;
  const lines = (card.code ?? '').split('\n');
  const fixedLine = broken !== undefined ? (card.fix ?? '').split('\n')[broken - 1] : undefined;
  const pixel = skin.name === 'arcade';

  const codeLine = (line: string, key: string | number, extra?: object) => (
    <Text key={key} style={[styles.code, { color: c.text }, compact && styles.codeCompact, extra]}>
      {tokenizeLine(line, language).map((t, j) => (
        <Text key={j} style={{ color: c.colors[t.kind], fontStyle: t.kind === 'comment' ? 'italic' : 'normal' }}>
          {t.text}
        </Text>
      ))}
      {line === '' ? ' ' : null}
    </Text>
  );

  return (
    <View>
      <View style={c.paper ? styles.paperWrap : null}>
        {c.paper ? <View style={styles.tape} /> : null}
        <View
          style={[
            styles.box,
            { backgroundColor: c.bg },
            c.border ? { borderWidth: 2, borderColor: c.border, borderRadius: 4, boxShadow: `0 0 16px ${c.border}55` } : null,
            c.paper ? styles.paper : null,
            compact && styles.boxCompact,
          ]}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.rows}>
              {lines.map((line, i) => {
                const n = String(i + 1);
                const isBug = answered && i + 1 === broken;
                const isWrongPick = answered && chosen === n && !isBug;
                return (
                  <Pressable
                    key={i}
                    disabled={answered}
                    onPress={() => onAnswer(n)}
                    accessibilityRole="button"
                    accessibilityLabel={`Line ${n}: ${line}`}
                    style={({ pressed }) => [
                      styles.row,
                      isBug && { backgroundColor: RIGHT_ROW },
                      isWrongPick && { backgroundColor: WRONG_ROW },
                      pressed && !answered && { backgroundColor: 'rgba(127,127,127,0.18)' },
                    ]}
                  >
                    <Text style={[styles.number, { color: c.colors.comment }, compact && styles.numberCompact]}>{n}</Text>
                    {codeLine(line, 'code', isWrongPick ? styles.struck : undefined)}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          {card.stdin !== undefined ? (
            <Text style={[styles.stdin, { color: c.colors.comment }]}>
              You type: <Text style={{ color: c.colors.number }}>{typedLines(card.stdin).join(', then ')}</Text>
            </Text>
          ) : null}
          {card.actions?.length ? (
            <Text style={[styles.stdin, { color: c.colors.comment }]}>
              Then you <Text style={{ color: c.colors.number }}>{actionsText(card.actions)}</Text>
            </Text>
          ) : null}
        </View>
      </View>
      {note}

      {card.pytest ? (
        <PytestBlock report={card.pytest} skin={skin} compact={compact} />
      ) : card.mypy ? (
        <MypyBlock report={card.mypy} skin={skin} compact={compact} />
      ) : card.traceback ? (
        <TracebackBlock
          traceback={card.traceback}
          skin={skin}
          compact={compact}
          says={isBrowserCard(card) ? 'The console says' : undefined}
        />
      ) : card.chart && !card.error && !card.output ? (
        // The broken code's chart is the symptom.
        <ChartBlock chart={card.chart} skin={skin} compact={compact} play={active} label={skin.name === 'arcade' ? '> WHAT IT DRAWS' : 'WHAT IT DRAWS'} />
      ) : (
        <OutputBlock label="WHAT HAPPENS" output={card.error ? undefined : card.output} error={card.error} skin={skin} compact={compact} />
      )}

      {answered && broken !== undefined && fixedLine !== undefined ? (
        <View
          style={[
            styles.fix,
            { backgroundColor: c.bg, borderLeftColor: pixel ? '#39FF88' : '#34D399' },
            compact && styles.fixCompact,
          ]}
        >
          <Text style={[styles.fixLabel, { color: c.colors.comment }]}>THE FIX</Text>
          <View style={styles.fixRow}>
            <Text style={[styles.number, { color: c.colors.comment }, compact && styles.numberCompact]}>{broken}</Text>
            {codeLine(fixedLine, 'fixed')}
          </View>
        </View>
      ) : null}
      {answered && card.memory ? <MemoryBlock picture={card.memory} skin={skin} language={language} compact={compact} /> : null}
      {answered && card.page ? <PageBlock page={card.page} skin={skin} compact={compact} /> : null}
      {!answered ? (
        <Text style={[styles.hint, { color: skin.inkSoft }, pixel && styles.hintPixel]}>
          {pixel ? 'TAP THE BUGGY LINE ↑' : 'tap the line with the bug ↑'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  paperWrap: { paddingTop: 10 },
  tape: {
    position: 'absolute',
    top: 0,
    left: '38%',
    width: 84,
    height: 22,
    backgroundColor: 'rgba(226,161,43,0.55)',
    transform: [{ rotate: '-4deg' }],
    zIndex: 2,
  },
  box: { borderRadius: 16, paddingVertical: 10 },
  paper: { borderRadius: 4, transform: [{ rotate: '-0.8deg' }], boxShadow: '0 8px 16px rgba(60,40,10,0.16)' },
  boxCompact: { paddingVertical: 6 },
  scroll: { minWidth: '100%' },
  rows: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10, paddingRight: 16, minHeight: 36 },
  number: { fontFamily: fonts.mono, fontSize: 13, width: 22, opacity: 0.8 },
  numberCompact: { fontSize: 12, width: 20 },
  code: { fontFamily: fonts.mono, fontSize: 16, lineHeight: 26 },
  codeCompact: { fontSize: 14, lineHeight: 22 },
  struck: { textDecorationLine: 'line-through', opacity: 0.7 },
  stdin: { fontFamily: fonts.mono, fontSize: 14, marginTop: 8, paddingHorizontal: 16 },
  hint: { fontFamily: fonts.hand, fontSize: 17, marginTop: 12 },
  hintPixel: { fontFamily: fonts.pixel, fontSize: 10, lineHeight: 18 },
  fix: { marginTop: 14, borderRadius: 12, borderLeftWidth: 6, paddingVertical: 8, paddingRight: 14 },
  fixCompact: { marginTop: 10, paddingVertical: 6 },
  fixLabel: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginLeft: 10, marginBottom: 2 },
  fixRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10 },
});
