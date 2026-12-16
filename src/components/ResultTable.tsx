import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { isNumberColumn, NULL_CELL, type ShownTable, type Table } from '../engine/table';
import { fonts, ink, type Skin } from '../theme';

interface Props {
  table: Table;
  color: string;
  /** NULLs and the "no rows" line. */
  muted: string;
  compact?: boolean;
  /** Smaller type, for a table inside an answer sticker. */
  small?: boolean;
}

const GAP = '  ';

/**
 * A result table in the code font: every cell padded to its column's width, so
 * columns line up without measuring anything. Numbers line up on the right.
 */
export function ResultTable({ table, color, muted, compact, small }: Props) {
  const widths = table.header.map((h, i) => Math.max(h.length, ...table.rows.map((r) => r[i]!.length)));
  const numeric = table.header.map((_, i) => isNumberColumn(table, i));
  const pad = (text: string, i: number) => (numeric[i] ? text.padStart(widths[i]!) : text.padEnd(widths[i]!));
  const size = small ? (compact ? styles.small : styles.smallRegular) : compact ? styles.compact : styles.regular;
  const label = `${table.header.join(', ')}. ${table.rows.length} ${table.rows.length === 1 ? 'row' : 'rows'}: ${table.rows
    .map((r) => r.join(', '))
    .join('; ')}`;
  return (
    <View accessible accessibilityLabel={label}>
      <Text style={[styles.cell, size, styles.head, { color }]}>{table.header.map((h, i) => pad(h, i)).join(GAP)}</Text>
      <View style={[styles.rule, { backgroundColor: color }]} />
      {table.rows.map((row, r) => (
        <Text key={r} style={[styles.cell, size, { color }]}>
          {row.map((value, i) => (
            <Text key={i} style={value === NULL_CELL ? { color: muted } : null}>
              {i > 0 ? GAP : ''}
              {pad(value, i)}
            </Text>
          ))}
        </Text>
      ))}
      {table.rows.length === 0 ? <Text style={[styles.none, { color: muted }]}>no rows</Text> : null}
    </View>
  );
}

/** The tables a card's code works on, pinned above the code like printouts. */
export function TablesBlock({ tables, skin, compact }: { tables: ShownTable[]; skin: Skin; compact?: boolean }) {
  const arcade = skin.name === 'arcade';
  const text = arcade ? '#C9F4FF' : ink;
  return (
    <View style={[styles.tables, compact && styles.tablesCompact]}>
      {tables.map(({ name, table }, i) => (
        <View
          key={name}
          style={[
            styles.sheet,
            arcade
              ? { backgroundColor: '#07070C', borderColor: '#4FD8FF', boxShadow: '0 0 12px rgba(79,216,255,0.35)' }
              : { backgroundColor: '#FFFDF6', borderColor: ink, boxShadow: `3px 3px 0px ${ink}` },
            { transform: [{ rotate: i % 2 ? '0.8deg' : '-0.8deg' }] },
          ]}
        >
          <Text style={[styles.sheetName, { color: arcade ? '#4FD8FF' : 'rgba(28,20,16,0.65)' }]}>TABLE: {name}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled>
            <ResultTable table={table} color={text} muted={arcade ? '#6E8A99' : 'rgba(28,20,16,0.45)'} compact={compact} />
          </ScrollView>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { fontFamily: fonts.mono },
  regular: { fontSize: 15, lineHeight: 22 },
  compact: { fontSize: 13, lineHeight: 19 },
  smallRegular: { fontSize: 15, lineHeight: 21 },
  small: { fontSize: 13, lineHeight: 18 },
  head: { fontFamily: fonts.monoBold },
  rule: { height: 1.5, opacity: 0.5, marginVertical: 2 },
  none: { fontFamily: fonts.hand, fontSize: 15, opacity: 0.9 },
  tables: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  tablesCompact: { marginBottom: 10, gap: 8 },
  sheet: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6, maxWidth: '100%' },
  sheetName: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 2 },
});
