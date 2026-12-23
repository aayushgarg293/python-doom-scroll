import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProgressStats } from '../engine/progress';
import { cream, fonts, ink, paletteHex } from '../theme';
import { Doodle } from './Doodle';
import { Texture } from './Texture';

interface Props {
  height: number;
  insetTop: number;
  insetBottom: number;
  total: number;
  stats: ProgressStats;
  streak: number;
  bestCombo: number;
  active: boolean;
  /** The pack's name, for the closing line. */
  packName: string;
  onBackToTop: () => void;
  onReset: () => void;
  /** Back to the pack picker, when there's more than one pack. */
  onPacks?: () => void;
}

/** The last page of the feed, until there are more cards. */
export function EndCard({ height, insetTop, insetBottom, total, stats, streak, bestCombo, active, packName, onBackToTop, onReset, onPacks }: Props) {
  const [confirming, setConfirming] = useState(false);
  const chips = [
    { label: 'cards seen', value: `${stats.seen}/${total}`, color: paletteHex('haldi') },
    { label: 'answers right', value: `${stats.correct}/${stats.answered}`, color: paletteHex('mint') },
    { label: 'day streak', value: String(streak), color: paletteHex('gulabi') },
    { label: 'best combo', value: String(bestCombo), color: paletteHex('cobalt') },
  ];
  return (
    <View style={[styles.page, { height, paddingTop: insetTop + 24, paddingBottom: insetBottom + 24 }]}>
      <Texture kind="grain" />
      <View style={styles.doodles}>
        <Doodle name="star" size={64} color={paletteHex('haldi')} play={active} />
        <Doodle name="sparkle" size={48} color={paletteHex('gulabi')} play={active} delay={300} />
        <Doodle name="heart" size={56} color={paletteHex('mint')} play={active} delay={600} />
      </View>
      <Text style={styles.title}>That&apos;s the end, for now.</Text>
      <View style={styles.chips}>
        {chips.map((c, i) => (
          <View key={c.label} style={[styles.chip, { backgroundColor: c.color, transform: [{ rotate: i % 2 ? '1.5deg' : '-1.5deg' }] }]}>
            <Text style={[styles.chipValue, c.color === paletteHex('cobalt') && { color: cream }]}>{c.value}</Text>
            <Text style={[styles.chipLabel, c.color === paletteHex('cobalt') && { color: cream }]}>{c.label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.text}>More {packName} topics are on the way. Until then, try what you learned for real.</Text>

      <Pressable style={({ pressed }) => [styles.primary, pressed && styles.pressed]} onPress={onBackToTop} accessibilityRole="button">
        <Text style={styles.primaryText}>Back to the first card ↑</Text>
      </Pressable>
      {onPacks ? (
        <Pressable style={({ pressed }) => [styles.other, pressed && styles.pressed]} onPress={onPacks} accessibilityRole="button">
          <Text style={styles.otherText}>Pick another pack</Text>
        </Pressable>
      ) : null}
      <Pressable
        style={styles.secondary}
        onPress={() => {
          if (!confirming) return setConfirming(true);
          setConfirming(false);
          onReset();
        }}
        accessibilityRole="button"
      >
        <Text style={[styles.secondaryText, confirming && { color: paletteHex('gulabi') }]}>
          {confirming ? 'Tap again to wipe your answers' : 'Reset progress'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 26, justifyContent: 'center', backgroundColor: ink, overflow: 'hidden' },
  doodles: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginBottom: 14 },
  title: { color: cream, fontFamily: fonts.display, fontSize: 36, lineHeight: 38, letterSpacing: -0.6, marginBottom: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginBottom: 20 },
  chip: { width: '48%', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  chipValue: { color: ink, fontFamily: fonts.display, fontSize: 26 },
  chipLabel: { color: ink, fontFamily: fonts.hand, fontSize: 15 },
  text: { color: 'rgba(246,235,214,0.75)', fontFamily: fonts.text, fontSize: 17, lineHeight: 25 },
  primary: { marginTop: 24, backgroundColor: paletteHex('haldi'), borderRadius: 999, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  primaryText: { color: ink, fontFamily: fonts.display, fontSize: 18 },
  other: { marginTop: 12, borderWidth: 2.5, borderColor: cream, borderRadius: 999, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  otherText: { color: cream, fontFamily: fonts.display, fontSize: 17 },
  secondary: { marginTop: 12, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: 'rgba(246,235,214,0.7)', fontFamily: fonts.text, fontSize: 15 },
});
