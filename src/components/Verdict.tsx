import { useEffect, useState } from 'react';
import { Animated, Easing, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Chart } from '../engine/chart';
import type { MemoryPicture } from '../engine/memory';
import { fonts, pickFor, type Skin } from '../theme';
import { ChartBlock } from './ChartBlock';
import { MypyBlock, PageBlock, PytestBlock, TracebackBlock } from './CodeBlock';
import { Doodle } from './Doodle';
import { MemoryBlock } from './MemoryBlock';
import { usePackLook } from './PackContext';
import { RichText } from './RichText';

interface Props {
  cardId: string;
  skin: Skin;
  correct: boolean;
  /** The right answer, to name it after a wrong one. */
  answer?: string;
  explanation?: string;
  error?: string;
  /** What Python prints as it crashes; shown in place of the one-line error. */
  traceback?: string;
  /** What pytest reports, for a predict card about tests. */
  pytest?: string;
  /** What mypy says, for a predict card about type hints (shown once answered). */
  mypy?: string;
  /** What memory holds when the code ends, for a predict card about names and objects (shown once answered). */
  memory?: MemoryPicture;
  /** A browser card's page after its script ran, for a predict card (shown once answered). */
  page?: string;
  /** Who printed the crash message, when not the pack's runner: "The console says" on a browser card. */
  says?: string;
  /** The chart the code draws, for a predict card about a chart (shown once answered). */
  chart?: Chart;
  language?: string;
  body?: string;
  /** Right answers in a row, shown from 2 up. */
  combo?: number;
  /** True when the answer was given just now (not restored from an earlier visit). */
  fresh: boolean;
  compact?: boolean;
  onOpen: () => void;
}

/** The stamp, the one-line why, and "tell me more" after an answer. */
export function Verdict({
  cardId,
  skin,
  correct,
  answer,
  explanation,
  error,
  traceback,
  pytest,
  mypy,
  memory,
  chart,
  page,
  says,
  language,
  body,
  combo,
  fresh,
  compact,
  onOpen,
}: Props) {
  const { words: packWords } = usePackLook();
  const [open, setOpen] = useState(false);
  const [stamp] = useState(() => new Animated.Value(fresh ? 0 : 1));
  useEffect(() => {
    if (!fresh) return;
    Animated.timing(stamp, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [fresh, stamp]);

  const swatch = correct ? skin.stampRight : skin.stampWrong;
  let words = pickFor(cardId, correct ? skin.verdicts.right : skin.verdicts.wrong);
  if (!correct && answer && answer.length <= 12 && !answer.includes('\n') && skin.name !== 'arcade') words = `${words}, it's ${answer}`;
  const pixel = skin.name === 'arcade';

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.row}>
        <Animated.View
          style={{
            opacity: stamp,
            transform: [
              { rotate: '-2deg' },
              { scale: stamp.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
            ],
          }}
        >
          <Text
            style={[
              pixel ? styles.stampPixel : styles.stamp,
              { backgroundColor: swatch.bg, color: swatch.text },
              compact && !pixel && styles.stampCompact,
            ]}
          >
            {words}
          </Text>
        </Animated.View>
        {correct ? <Doodle name="sparkle" size={38} color={skin.ink} play={fresh} delay={200} duration={450} /> : null}
        {correct && combo && combo >= 2 ? (
          <Text style={[styles.combo, { backgroundColor: skin.ink, color: skin.background }]}>
            COMBO ×{combo}
          </Text>
        ) : null}
      </View>
      {pytest ? <PytestBlock report={pytest} skin={skin} compact={compact} /> : null}
      {mypy ? <MypyBlock report={mypy} skin={skin} compact={compact} /> : null}
      {memory ? <MemoryBlock picture={memory} skin={skin} language={language} compact={compact} /> : null}
      {page ? <PageBlock page={page} skin={skin} compact={compact} /> : null}
      {chart ? <ChartBlock chart={chart} skin={skin} compact={compact} /> : null}
      {traceback ? (
        <TracebackBlock traceback={traceback} skin={skin} compact={compact} says={says} />
      ) : error ? (
        <Text style={[styles.error, { color: skin.ink, fontFamily: skin.textFont }]}>{packWords.errorSentence(error)}</Text>
      ) : null}
      {explanation ? (
        <Text style={[styles.explanation, { color: skin.ink, fontFamily: skin.textFont }, compact && styles.explanationCompact]}>
          {explanation}
        </Text>
      ) : null}
      {body ? (
        open ? (
          <RichText style={[styles.explanation, styles.body, { color: skin.ink, fontFamily: skin.textFont }, compact && styles.explanationCompact]} skin={skin}>
            {body}
          </RichText>
        ) : (
          <Pressable
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setOpen(true);
              onOpen();
            }}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Text style={[styles.more, { color: skin.ink }]}>tell me more ↓</Text>
          </Pressable>
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18 },
  wrapCompact: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  stamp: { fontFamily: fonts.hand, fontSize: 22, lineHeight: 34, paddingHorizontal: 12, borderRadius: 8, overflow: 'hidden' },
  stampCompact: { fontSize: 19, lineHeight: 30 },
  stampPixel: { fontFamily: fonts.pixel, fontSize: 15, lineHeight: 22, paddingHorizontal: 12, paddingVertical: 8 },
  combo: { fontFamily: fonts.display, fontSize: 13, letterSpacing: 0.8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  error: { fontSize: 16, marginTop: 10, opacity: 0.85 },
  explanation: { fontSize: 18, lineHeight: 25, marginTop: 8 },
  explanationCompact: { fontSize: 16, lineHeight: 22 },
  body: { marginTop: 10 },
  more: { fontFamily: fonts.hand, fontSize: 18, textDecorationLine: 'underline', marginTop: 8 },
});
