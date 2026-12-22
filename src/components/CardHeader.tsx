import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, type Skin } from '../theme';
import { FlameIcon, PacksIcon, SoundIcon } from './Icons';

interface Props {
  skin: Skin;
  topicTitle: string;
  position: number;
  total: number;
  streak: number;
  soundOn: boolean;
  onToggleSound: () => void;
  /** Back to the pack picker; no button when there's only one pack. */
  onPacks?: () => void;
  /** A mock round's time left, in place of the streak. */
  clock?: string;
}

/** Progress, topic, streak and the sound switch, drawn in each card's own colours. */
export function CardHeader({ skin, topicTitle, position, total, streak, soundOn, onToggleSound, onPacks, clock }: Props) {
  const pixel = skin.name === 'arcade';
  return (
    <View>
      <View style={[styles.track, { backgroundColor: pixel ? '#1A1A2A' : `${skin.ink}26` }]}>
        <View
          style={[
            styles.bar,
            { width: `${Math.min(100, (position / total) * 100)}%`, backgroundColor: pixel ? '#39FF88' : skin.ink },
            pixel && { boxShadow: '0 0 8px #39FF88' },
          ]}
        />
      </View>
      <View style={styles.row}>
        {onPacks ? (
          <Pressable onPress={onPacks} hitSlop={10} style={styles.packs} accessibilityRole="button" accessibilityLabel={clock ? 'End the round' : 'All packs'}>
            <PacksIcon color={pixel ? '#34E6FF' : skin.ink} size={18} />
          </Pressable>
        ) : null}
        <Text
          numberOfLines={1}
          style={[styles.topic, { color: pixel ? '#34E6FF' : skin.ink }, pixel && styles.pixel]}
        >
          {`${topicTitle} · ${position}/${total}`.toUpperCase()}
        </Text>
        {clock ? (
          <Text
            style={[styles.clock, pixel ? { borderWidth: 2, borderColor: '#39FF88', color: '#39FF88' } : { backgroundColor: skin.ink, color: skin.background }]}
            accessibilityLabel={clock}
          >
            {clock}
          </Text>
        ) : streak > 0 ? (
          <View
            style={[
              styles.streak,
              pixel ? { borderWidth: 2, borderColor: '#39FF88' } : { backgroundColor: skin.ink },
            ]}
            accessibilityLabel={`${streak} day streak`}
          >
            <FlameIcon color={pixel ? '#39FF88' : skin.background} />
            <Text style={[styles.streakText, { color: pixel ? '#39FF88' : skin.background }]}>{streak}</Text>
          </View>
        ) : null}
        <Pressable
          onPress={onToggleSound}
          hitSlop={10}
          style={styles.sound}
          accessibilityRole="switch"
          accessibilityState={{ checked: soundOn }}
          accessibilityLabel="Sound"
        >
          <SoundIcon color={pixel ? '#34E6FF' : skin.ink} on={soundOn} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, minHeight: 36 },
  topic: { flex: 1, fontFamily: fonts.display, fontSize: 13, letterSpacing: 1 },
  pixel: { fontFamily: fonts.pixel, fontSize: 8, letterSpacing: 0 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  clock: { fontFamily: fonts.display, fontSize: 14, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' },
  streakText: { fontFamily: fonts.display, fontSize: 14 },
  sound: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  packs: { width: 30, height: 36, alignItems: 'flex-start', justifyContent: 'center', marginRight: -2 },
});
