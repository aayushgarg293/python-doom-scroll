import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Card } from '../engine/types';
import { colors, fonts } from '../theme';
import { BodySheet } from './BodySheet';

interface Props {
  card: Card;
  chosen?: string;
  onAnswer: (option: string) => void;
  compact?: boolean;
}

/** Tap-to-answer options for predict and quiz cards, with instant feedback. */
export function AnswerOptions({ card, chosen, onAnswer, compact }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const answered = chosen !== undefined;
  const isCorrect = answered && chosen === card.answer;
  // Predict options are program output, so they're shown in the code font.
  const mono = card.type === 'predict';

  return (
    <View>
      <View style={[styles.options, compact && styles.optionsCompact]}>
        {(card.options ?? []).map((option, i) => {
          const isAnswer = option === card.answer;
          const isChosen = option === chosen;
          const state = !answered ? 'idle' : isAnswer ? 'right' : isChosen ? 'wrong' : 'dim';
          return (
            <Pressable
              key={option}
              disabled={answered}
              onPress={() => onAnswer(option)}
              accessibilityRole="button"
              accessibilityState={{ disabled: answered, selected: isChosen }}
              style={({ pressed }) => [styles.option, compact && styles.optionCompact, optionStyles[state], pressed && styles.pressed]}
            >
              <Text style={[styles.letter, state === 'right' && { color: colors.correct }, state === 'wrong' && { color: colors.wrong }]}>
                {state === 'right' ? '✓' : state === 'wrong' ? '✗' : String.fromCharCode(65 + i)}
              </Text>
              <Text style={[mono ? styles.optionMono : styles.optionText, state === 'dim' && styles.dimText]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>

      {answered ? (
        <View style={[styles.result, compact && styles.resultCompact]}>
          <Text style={[styles.verdict, { color: isCorrect ? colors.correct : colors.wrong }]}>
            {isCorrect ? 'Correct!' : 'Not quite.'}
            {card.error ? <Text style={styles.errorNote}>{`  Python stops with a ${card.error}.`}</Text> : null}
          </Text>
          {card.explanation ? <Text style={[styles.explanation, compact && styles.explanationCompact]}>{card.explanation}</Text> : null}
          {card.body ? (
            <Pressable onPress={() => setSheetOpen(true)} hitSlop={10} accessibilityRole="button">
              <Text style={styles.more}>Tell me more →</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {card.body ? (
        <BodySheet visible={sheetOpen} title={card.hook} body={card.body} onClose={() => setSheetOpen(false)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 10 },
  optionsCompact: { gap: 8 },
  optionCompact: { minHeight: 44, paddingVertical: 7 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pressed: { opacity: 0.7 },
  letter: { width: 28, color: colors.textMuted, fontSize: 16, fontWeight: '700' },
  optionText: { flex: 1, color: colors.text, fontSize: 17, lineHeight: 23 },
  optionMono: { flex: 1, color: colors.text, fontSize: 17, lineHeight: 24, fontFamily: fonts.mono },
  dimText: { color: colors.textMuted },
  result: { marginTop: 16 },
  resultCompact: { marginTop: 12 },
  verdict: { fontSize: 20, fontWeight: '800' },
  errorNote: { color: colors.text, fontSize: 16, fontWeight: '600' },
  explanation: { color: colors.text, fontSize: 17, lineHeight: 25, marginTop: 6 },
  explanationCompact: { fontSize: 16, lineHeight: 23 },
  more: { color: colors.blue, fontSize: 16, fontWeight: '700', marginTop: 10 },
});

const optionStyles = StyleSheet.create({
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  right: { backgroundColor: colors.correctSoft, borderColor: colors.correct },
  wrong: { backgroundColor: colors.wrongSoft, borderColor: colors.wrong },
  dim: { backgroundColor: colors.surface, borderColor: colors.surface, opacity: 0.6 },
});
