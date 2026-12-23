import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { buildFeed } from '../engine/feed';
import { MISTAKES_MIN, mockSettings } from '../engine/mock';
import { tokenizeLine } from '../engine/highlight';
import { packColors, type PackSummary } from '../engine/summary';
import type { Pack } from '../engine/types';
import type { RoundMode } from './MockRound';
import { usePackSummaries } from '../engine/usePackSummaries';
import palette from '../palette.json';
import { cream, FALLBACK_COLORS, fonts, ink, paletteHex, skinFor } from '../theme';
import { Doodle } from './Doodle';
import { Texture } from './Texture';

const DOODLES = ['sparkle', 'star', 'rocket', 'idea'];
const TILT = ['-1.2deg', '1deg', '-0.8deg', '1.2deg'];

const textOn = (key: string) => ((palette as Record<string, { text: string }>)[key]?.text === 'dark' ? ink : cream);

/** The first screen when the app has more than one pack: one big poster per pack, in its own colours. */
interface PickerProps {
  packs: Pack[];
  onPick: (pack: Pack) => void;
  /** Opens a mock round or a mistakes round, for a pack that has rounds. */
  onRound?: (pack: Pack, mode: RoundMode) => void;
}

export function PackPicker({ packs, onPick, onRound }: PickerProps) {
  const insets = useSafeAreaInsets();
  const summaries = usePackSummaries(packs);
  return (
    <View style={styles.page}>
      <StatusBar style="light" />
      <Texture kind="grain" />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28 }]}>
        <Text style={styles.kicker}>pick one, switch any time</Text>
        <Text style={styles.title}>What are we learning today?</Text>
        {packs.map((pack, i) => (
          <PackPoster
            key={pack.manifest.id}
            pack={pack}
            index={i}
            summary={summaries[pack.manifest.id]}
            onPress={() => onPick(pack)}
            onRound={onRound && mockSettings(pack) ? (mode) => onRound(pack, mode) : undefined}
          />
        ))}
      </ScrollView>
    </View>
  );
}

interface PosterProps {
  pack: Pack;
  index: number;
  summary?: PackSummary;
  onPress: () => void;
  /** Starts a mock round or a mistakes round, for a pack that has rounds. */
  onRound?: (mode: RoundMode) => void;
}

function PackPoster({ pack, index, summary, onPress, onRound }: PosterProps) {
  const [main, second = main, third = second] = packColors(pack, FALLBACK_COLORS);
  const fg = textOn(main!);
  const skin = skinFor(undefined, main!);
  // A taste of the pack: the first line of code its feed shows.
  const sample = useMemo(() => buildFeed(pack).find((c) => c.code)?.code?.split('\n')[0], [pack]);
  const started = !!summary && summary.resumeAt > 0;
  const share = summary && summary.total ? Math.min(1, summary.seen / summary.total) : 0;
  const { name, tagline, runner } = pack.manifest;
  const mock = mockSettings(pack);
  const best = summary?.bestRound;
  const mistakes = summary?.mistakes ?? 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${tagline ?? ''} ${started ? `Continue at card ${summary!.resumeAt}` : 'Start'}`}
      style={({ pressed }) => [
        styles.poster,
        {
          backgroundColor: paletteHex(main!),
          boxShadow: `7px 7px 0px ${paletteHex(second!)}`,
          transform: [{ rotate: TILT[index % TILT.length]! }],
        },
        pressed && styles.pressed,
      ]}
    >
      <Texture kind="grain" />
      <View style={styles.topRow}>
        <Text style={[styles.chip, { backgroundColor: fg, color: paletteHex(main!) }]}>
          {summary ? `${summary.topics} TOPICS · ${summary.total} CARDS` : ' '}
        </Text>
        <Doodle name={DOODLES[index % DOODLES.length]!} size={54} color={fg} play delay={200 + index * 250} />
      </View>

      <Text style={[styles.name, { color: fg }]} numberOfLines={1} adjustsFontSizeToFit>
        {name}
      </Text>
      {tagline ? <Text style={[styles.tagline, { color: fg }]}>{tagline}</Text> : null}

      {sample ? (
        <View style={[styles.code, { backgroundColor: skin.code.bg }]}>
          <Text style={styles.codeText} numberOfLines={1}>
            {tokenizeLine(sample, runner).map((t, j) => (
              <Text key={j} style={{ color: skin.code.colors[t.kind] }}>
                {t.text}
              </Text>
            ))}
          </Text>
        </View>
      ) : null}

      <View style={styles.bottomRow}>
        <View style={styles.progress}>
          <Text style={[styles.progressText, { color: fg }]}>
            {started ? `card ${summary!.resumeAt} of ${summary!.total}` : 'start at card 1'}
          </Text>
          <View style={[styles.track, { backgroundColor: `${fg}33` }]}>
            <View style={[styles.bar, { backgroundColor: fg, width: `${Math.round(share * 100)}%` }]} />
          </View>
        </View>
        <View style={[styles.go, { backgroundColor: paletteHex(third!), borderColor: ink }]}>
          <Text style={[styles.goText, { color: textOn(third!) }]}>{started ? 'Continue →' : 'Start →'}</Text>
        </View>
      </View>
      {onRound ? (
        <Pressable
          onPress={() => onRound('mock')}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Mock round: ${mock!.cards} cards in ${mock!.minutes} minutes${best ? `, best ${best.correct} of ${best.total}` : ''}`}
          style={({ pressed }) => [styles.mock, { borderColor: fg }, pressed && styles.mockPressed]}
        >
          <Text style={[styles.mockText, { color: fg }]}>Mock round →</Text>
          <Text style={[styles.mockBest, { color: fg }]}>
            {best ? `best ${best.correct} of ${best.total}` : `${mock!.cards} cards, ${mock!.minutes} min`}
          </Text>
        </Pressable>
      ) : null}
      {onRound && mistakes >= MISTAKES_MIN ? (
        <Pressable
          onPress={() => onRound('mistakes')}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Redo my mistakes: ${mistakes} cards answered wrong`}
          style={({ pressed }) => [styles.mock, styles.mistakes, { borderColor: fg }, pressed && styles.mockPressed]}
        >
          <Text style={[styles.mockText, { color: fg }]}>Redo my mistakes →</Text>
          <Text style={[styles.mockBest, { color: fg }]}>{`${mistakes} to fix`}</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ink },
  content: { paddingHorizontal: 24, gap: 30 },
  kicker: { color: paletteHex('haldi'), fontFamily: fonts.hand, fontSize: 18, marginBottom: -24, transform: [{ rotate: '-2deg' }] },
  title: { color: cream, fontFamily: fonts.display, fontSize: 38, lineHeight: 40, letterSpacing: -0.8 },
  poster: { borderRadius: 22, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20, overflow: 'hidden', minHeight: 250 },
  pressed: { transform: [{ translateX: 3 }, { translateY: 3 }], boxShadow: 'none' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { fontFamily: fonts.display, fontSize: 12, letterSpacing: 1, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, overflow: 'hidden' },
  name: { fontFamily: fonts.display, fontSize: 72, lineHeight: 76, letterSpacing: -2.5, marginTop: 4 },
  tagline: { fontFamily: fonts.text, fontSize: 18, lineHeight: 24, marginTop: 2 },
  code: { alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7, marginTop: 14 },
  codeText: { fontFamily: fonts.mono, fontSize: 15 },
  bottomRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 14, marginTop: 18 },
  progress: { flex: 1 },
  progressText: { fontFamily: fonts.hand, fontSize: 17, marginBottom: 4 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
  go: {
    borderWidth: 3,
    borderRadius: 16,
    paddingHorizontal: 16,
    minHeight: 50,
    justifyContent: 'center',
    boxShadow: `4px 4px 0px ${ink}`,
    transform: [{ rotate: '-2deg' }],
  },
  goText: { fontFamily: fonts.display, fontSize: 18 },
  mock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 16,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  mockPressed: { opacity: 0.7 },
  mistakes: { marginTop: 10 },
  mockText: { flexShrink: 1, fontFamily: fonts.display, fontSize: 16 },
  mockBest: { fontFamily: fonts.hand, fontSize: 17 },
});
