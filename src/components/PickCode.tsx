import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Card } from '../engine/types';
import { fonts, ink, type Skin } from '../theme';
import { CodeBlock } from './CodeBlock';

interface Props {
  card: Card;
  skin: Skin;
  language?: string;
  /** "A" or "B", once answered. */
  chosen?: string;
  onAnswer: (choice: string) => void;
  compact?: boolean;
  /** The margin note, placed under the snippets like on other cards. */
  note?: React.ReactNode;
}

const RIGHT = '#34D399';
const WRONG = '#FF5A4F';

/**
 * Which is better? Two snippets that do the same thing, A above B. Tap the one
 * that reads better. Answering rings the better one and adds what both print
 * below; the snippets themselves never move.
 */
export function PickCode({ card, skin, language, chosen, onAnswer, compact, note }: Props) {
  const answered = chosen !== undefined;
  const arcade = skin.name === 'arcade';
  const right = arcade ? '#39FF88' : RIGHT;
  const wrong = arcade ? '#FF3EA5' : WRONG;
  const snippets: [string, string][] = [
    ['A', card.code ?? ''],
    ['B', card.alt ?? ''],
  ];

  return (
    <View>
      {snippets.map(([letter, code]) => {
        const isBetter = answered && letter === card.answer;
        const isWrongPick = answered && chosen === letter && !isBetter;
        const ring = isBetter ? right : isWrongPick ? wrong : 'transparent';
        return (
          <Pressable
            key={letter}
            disabled={answered}
            onPress={() => onAnswer(letter)}
            accessibilityRole="button"
            accessibilityLabel={`Snippet ${letter}: ${code}`}
            style={({ pressed }) => [
              styles.choice,
              compact && styles.choiceCompact,
              { borderColor: ring },
              pressed && !answered && styles.pressed,
              answered && !isBetter && styles.dim,
            ]}
          >
            <CodeBlock code={code} skin={skin} language={language} stdin={letter === 'A' ? card.stdin : undefined} compact />
            <View style={styles.tagRow}>
              <Text
                style={[
                  styles.letter,
                  arcade
                    ? { color: '#07070C', backgroundColor: '#34E6FF', fontFamily: fonts.pixel, fontSize: 12, lineHeight: 30 }
                    : { color: skin.sticker.text, backgroundColor: skin.sticker.bg, borderColor: ink, borderWidth: 2 },
                ]}
              >
                {letter}
              </Text>
              {isBetter ? (
                <Text style={[styles.tag, { color: ink, backgroundColor: right }, arcade && styles.tagPixel]}>{arcade ? 'WINNER' : 'the better one'}</Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
      {note}
      {answered && card.output !== undefined ? (
        // A slim line, not a sticker: two snippets already make this a tall card.
        <View style={styles.both}>
          <Text style={[styles.bothLabel, { color: skin.inkSoft }, arcade && styles.bothLabelPixel]}>{arcade ? 'BOTH PRINT' : 'both print'}</Text>
          <Text style={[styles.bothText, { color: skin.ink }]}>{card.output === '' ? '(nothing)' : card.output}</Text>
        </View>
      ) : !answered ? (
        <Text style={[styles.hint, { color: skin.inkSoft }, arcade && styles.hintPixel]}>
          {arcade ? 'PICK THE CLEANER CODE ↑' : 'tap the one that reads better ↑'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  choice: { borderWidth: 3, borderRadius: 20, padding: 4, marginTop: 10, marginBottom: 4 },
  choiceCompact: { marginTop: 8, marginBottom: 2 },
  pressed: { opacity: 0.75 },
  dim: { opacity: 0.6 },
  // The letter sits on the snippet's top edge, so it costs no height.
  tagRow: { position: 'absolute', top: -12, right: 16, zIndex: 3, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  letter: { fontFamily: fonts.display, fontSize: 15, width: 30, height: 30, lineHeight: 26, textAlign: 'center', borderRadius: 15, overflow: 'hidden' },
  tag: { fontFamily: fonts.hand, fontSize: 15, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' },
  tagPixel: { fontFamily: fonts.pixel, fontSize: 10, lineHeight: 14, paddingVertical: 4 },
  both: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 8 },
  bothLabel: { fontFamily: fonts.hand, fontSize: 16 },
  bothLabelPixel: { fontFamily: fonts.pixel, fontSize: 10 },
  bothText: { fontFamily: fonts.monoBold, fontSize: 16, lineHeight: 23, flexShrink: 1 },
  hint: { fontFamily: fonts.hand, fontSize: 17, marginTop: 10 },
  hintPixel: { fontFamily: fonts.pixel, fontSize: 12 },
});
