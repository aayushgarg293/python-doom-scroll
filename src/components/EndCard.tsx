import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProgressStats } from '../engine/progress';
import { colors } from '../theme';

interface Props {
  height: number;
  padTop: number;
  padBottom: number;
  total: number;
  stats: ProgressStats;
  onBackToTop: () => void;
  onReset: () => void;
}

/** The last page of the feed, until there are more cards. */
export function EndCard({ height, padTop, padBottom, total, stats, onBackToTop, onReset }: Props) {
  const [confirming, setConfirming] = useState(false);
  return (
    <View style={[styles.page, { height, paddingTop: padTop, paddingBottom: padBottom }]}>
      <Text style={styles.emoji}>🎉</Text>
      <Text style={styles.title}>You reached the end, for now.</Text>
      <Text style={styles.text}>
        You&apos;ve seen {stats.seen} of {total} cards and got {stats.correct} of {stats.answered} answers right.
      </Text>
      <Text style={styles.text}>More topics are on the way. Until then, open a real Python file and try what you learned.</Text>

      <Pressable style={styles.primary} onPress={onBackToTop} accessibilityRole="button">
        <Text style={styles.primaryText}>Back to the first card</Text>
      </Pressable>
      <Pressable
        style={styles.secondary}
        onPress={() => {
          if (!confirming) return setConfirming(true);
          setConfirming(false);
          onReset();
        }}
        accessibilityRole="button"
      >
        <Text style={[styles.secondaryText, confirming && { color: colors.wrong }]}>
          {confirming ? 'Tap again to wipe all progress' : 'Reset progress'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 28, justifyContent: 'center', backgroundColor: colors.background },
  emoji: { fontSize: 56, marginBottom: 12 },
  title: { color: colors.text, fontSize: 30, lineHeight: 38, fontWeight: '800', marginBottom: 14 },
  text: { color: colors.textMuted, fontSize: 18, lineHeight: 27, marginBottom: 10 },
  primary: { marginTop: 24, backgroundColor: colors.accent, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  primaryText: { color: '#1A1A1A', fontSize: 17, fontWeight: '700' },
  secondary: { marginTop: 14, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: colors.textMuted, fontSize: 15, fontWeight: '600' },
});
