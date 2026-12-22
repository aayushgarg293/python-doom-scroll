import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BLANK, traceGrid } from '../engine/trace';
import type { Card } from '../engine/types';
import { fonts, ink, type Skin } from '../theme';

interface Props {
  card: Card;
  skin: Skin;
  /** The option the reader picked, once answered: the blank cell then shows the right value. */
  chosen?: string;
  compact?: boolean;
}

const GAP = '  ';

/**
 * A trace card's table of variables, pass by pass, like a dry run on paper.
 * One cell is a "?" sticker until the card is answered; then it shows the
 * right value. Cells are padded to their column's width in the code font, so
 * the columns line up without measuring anything (as in ResultTable).
 */
export function TraceTable({ card, skin, chosen, compact }: Props) {
  const grid = traceGrid(card);
  if (!grid) return null;
  const arcade = skin.name === 'arcade';
  const zine = skin.name === 'zine';
  const text = arcade ? '#C9F4FF' : ink;
  const soft = arcade ? '#6E8A99' : 'rgba(28,20,16,0.55)';
  const answered = chosen !== undefined;
  const [blankRow, blankCol] = grid.blank;
  const size = compact ? styles.compact : styles.regular;
  const pad = (value: string, col: number) => (col === 0 ? value.padEnd(grid.widths[0]!) : value.padStart(grid.widths[col]!));
  const hole = answered ? { backgroundColor: skin.right.bg, color: skin.right.text } : { backgroundColor: skin.accent, color: arcade ? '#07070C' : '#FFF9EA' };

  const label = `${grid.header.slice(1).join(', ')}. ${grid.rows
    .map((row, r) => `${row.label}: ${row.cells.map((c, i) => (r === blankRow && i === blankCol && !answered ? 'blank' : c)).join(', ')}`)
    .join('; ')}`;

  return (
    <View
      style={[
        styles.sheet,
        arcade
          ? { backgroundColor: '#07070C', borderColor: '#4FD8FF', boxShadow: '0 0 12px rgba(79,216,255,0.35)' }
          : zine
            ? { backgroundColor: '#FFF9EA', borderColor: '#1F1A16', borderStyle: 'dashed' }
            : { backgroundColor: '#FFFDF6', borderColor: ink, boxShadow: `4px 4px 0px ${ink}` },
        compact && styles.sheetCompact,
      ]}
      accessible
      accessibilityLabel={label}
    >
      <Text style={[styles.title, { color: arcade ? '#4FD8FF' : soft }]}>{arcade ? 'TRACE LOG' : 'DRY RUN'}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled>
        <View>
          <Text style={[styles.cell, size, styles.head, { color: text }]}>{grid.header.map((h, i) => pad(h, i)).join(GAP)}</Text>
          <View style={[styles.rule, { backgroundColor: text }]} />
          {grid.rows.map((row, r) => (
            <Text key={r} style={[styles.cell, size, { color: text }]}>
              <Text style={{ color: soft }}>{pad(row.label, 0)}</Text>
              {row.cells.map((value, c) => {
                const isBlank = r === blankRow && c === blankCol;
                const shown = isBlank && !answered ? BLANK.padStart(grid.widths[c + 1]!) : pad(value, c + 1);
                return (
                  <Text key={c}>
                    {GAP}
                    <Text style={isBlank ? [styles.hole, hole] : null}>{shown}</Text>
                  </Text>
                );
              })}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { marginTop: 14, borderWidth: 2, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, alignSelf: 'flex-start', maxWidth: '100%' },
  sheetCompact: { marginTop: 10, paddingVertical: 6 },
  title: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 2 },
  cell: { fontFamily: fonts.mono },
  regular: { fontSize: 16, lineHeight: 25 },
  compact: { fontSize: 14, lineHeight: 21 },
  head: { fontFamily: fonts.monoBold },
  rule: { height: 1.5, opacity: 0.5, marginVertical: 2 },
  hole: { fontFamily: fonts.monoBold },
});
