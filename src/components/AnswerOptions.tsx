import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { parseTable, type Table } from '../engine/table';
import type { Card } from '../engine/types';
import { fonts, type Skin } from '../theme';
import { usePackLook } from './PackContext';
import { ResultTable } from './ResultTable';

interface Props {
  card: Card;
  skin: Skin;
  chosen?: string;
  onAnswer: (option: string) => void;
  compact?: boolean;
}

const TILT = ['-1.5deg', '1.2deg', '1deg', '-1.2deg'];
/** Options this short sit two to a row; longer ones get a row each. */
const GRID_MAX_CHARS = 10;
/** Result-table options this narrow and short sit two to a row. */
const GRID_MAX_TABLE_CHARS = 14;
const GRID_MAX_TABLE_LINES = 4;

/** Tap-to-answer stickers for predict, quiz and trace cards. */
export function AnswerOptions({ card, skin, chosen, onAnswer, compact }: Props) {
  const { words } = usePackLook();
  const options = card.options ?? [];
  const answered = chosen !== undefined;
  // Predict options are what the code gives back: in a table pack, small result tables.
  const tables = new Map<string, Table>();
  if (words.table && card.type === 'predict') {
    for (const o of options) {
      const t = o === 'Error' ? undefined : parseTable(o);
      if (t) tables.set(o, t);
    }
  }
  const grid =
    tables.size > 0
      ? options.every((o) => o.split('\n').length <= GRID_MAX_TABLE_LINES && o.split('\n').every((l) => l.length <= GRID_MAX_TABLE_CHARS))
      : options.every((o) => o.length <= GRID_MAX_CHARS);
  // Predict options are program output, so they're shown in the code font.
  // Predict options are program output and trace options are values, so they're shown in the code font.
  const mono = card.type === 'predict' || card.type === 'trace';
  const [bump] = useState(() => new Animated.Value(0));

  return (
    <View style={[styles.options, grid && styles.grid]}>
      {options.map((option, i) => {
        const isAnswer = option === card.answer;
        const isChosen = option === chosen;
        const state = !answered ? 'idle' : isAnswer ? 'right' : isChosen ? 'wrong' : 'dim';
        const tilt = TILT[i % TILT.length]!;
        const motion =
          state === 'right'
            ? [{ scale: bump.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.1, 1] }) }]
            : state === 'wrong'
              ? [{ translateX: bump.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -7, 7, -4, 4, 0] }) }]
              : [];
        const look =
          state === 'right'
            ? { backgroundColor: skin.right.bg, borderColor: skin.sticker.border }
            : state === 'wrong'
              ? { backgroundColor: skin.wrong.bg, borderColor: skin.wrong.bg === skin.sticker.bg ? skin.wrong.text : skin.wrong.bg }
              : state === 'dim'
                ? { backgroundColor: 'transparent', borderColor: skin.inkSoft, opacity: 0.55 }
                : {
                    backgroundColor: skin.sticker.bg,
                    borderColor: skin.sticker.border,
                    boxShadow: skin.name === 'arcade' ? `0 0 12px ${skin.sticker.shadow}` : `4px 4px 0px ${skin.sticker.shadow}`,
                  };
        const textColor = state === 'right' ? skin.right.text : state === 'wrong' ? skin.wrong.text : state === 'dim' ? skin.ink : skin.sticker.text;
        return (
          <Animated.View key={option} style={[grid ? styles.cell : styles.row, { transform: [{ rotate: tilt }, ...motion] }]}>
            <Pressable
              disabled={answered}
              onPress={() => {
                bump.setValue(0);
                Animated.timing(bump, { toValue: 1, duration: 380, useNativeDriver: true }).start();
                onAnswer(option);
              }}
              accessibilityRole="button"
              accessibilityState={{ disabled: answered, selected: isChosen }}
              style={({ pressed }) => [styles.sticker, compact && styles.stickerCompact, look, pressed && styles.pressed]}
            >
              {tables.has(option) ? (
                <View style={[grid && styles.centerTable, state === 'wrong' && styles.crossed]}>
                  <ResultTable table={tables.get(option)!} color={textColor} muted={textColor} compact={compact} small />
                </View>
              ) : (
                <Text
                  style={[
                    mono ? styles.mono : styles.text,
                    { color: textColor, fontFamily: mono ? fonts.monoBold : skin.textFont },
                    grid && styles.centerText,
                    state === 'wrong' && styles.struck,
                    compact && (mono ? styles.monoCompact : styles.textCompact),
                  ]}
                >
                  {option}
                </Text>
              )}
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  cell: { width: '47.5%' },
  row: { width: '100%' },
  sticker: {
    minHeight: 56,
    borderWidth: 3,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  stickerCompact: { minHeight: 46, paddingVertical: 6 },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }], boxShadow: 'none' },
  mono: { fontSize: 20, lineHeight: 26 },
  monoCompact: { fontSize: 17, lineHeight: 22 },
  text: { fontSize: 17, lineHeight: 23 },
  textCompact: { fontSize: 15, lineHeight: 20 },
  centerText: { textAlign: 'center' },
  struck: { textDecorationLine: 'line-through' },
  centerTable: { alignSelf: 'center' },
  crossed: { opacity: 0.7 },
});
