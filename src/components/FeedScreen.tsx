import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { buildFeed, topicTitles } from '../engine/feed';
import { stats as countStats } from '../engine/progress';
import type { Card, Pack } from '../engine/types';
import { useProgress } from '../engine/useProgress';
import { colors } from '../theme';
import { CardView } from './CardView';
import { EndCard } from './EndCard';

const HEADER_HEIGHT = 44;
const END_ID = '__end__';
type Item = Card | { id: typeof END_ID };

/** The full-screen, swipe-up feed for one pack. */
export function FeedScreen({ pack }: { pack: Pack }) {
  const insets = useSafeAreaInsets();
  const feed = useMemo(() => buildFeed(pack), [pack]);
  const titles = useMemo(() => topicTitles(pack), [pack]);
  const items = useMemo<Item[]>(() => [...feed, { id: END_ID }], [feed]);
  const { progress, loaded, resumeCardId, seen, answer, reset } = useProgress(pack.manifest.id);

  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Item>>(null);

  // Where to open: the card on screen last time (worked out once, after loading).
  const startIndex = useMemo(
    () => (loaded ? Math.max(0, feed.findIndex((c) => c.id === resumeCardId)) : null),
    [loaded, feed, resumeCardId],
  );

  // `seen` never changes for a pack, so FlatList gets one stable callback.
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      const first = viewableItems[0];
      if (!first || first.index == null) return;
      const item = first.item as Item;
      setIndex(first.index);
      if (item.id !== END_ID) seen(item.id);
    },
    [seen],
  );

  const onAnswer = useCallback(
    (card: Card, option: string) => {
      answer(card, option);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(
          option === card.answer ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
        ).catch(() => undefined);
      }
    },
    [answer],
  );

  const counts = useMemo(() => countStats(progress), [progress]);
  const padTop = insets.top + HEADER_HEIGHT;
  const padBottom = insets.bottom + 20;
  const current = items[index];
  const currentTopic = current && current.id !== END_ID ? titles.get((current as Card).topic) : undefined;

  const renderItem = ({ item, index: i }: { item: Item; index: number }) =>
    item.id === END_ID ? (
      <EndCard
        height={height}
        padTop={padTop}
        padBottom={padBottom}
        total={feed.length}
        stats={counts}
        onBackToTop={() => listRef.current?.scrollToIndex({ index: 0, animated: false })}
        onReset={() => {
          reset();
          listRef.current?.scrollToIndex({ index: 0, animated: false });
        }}
      />
    ) : (
      <CardView
        card={item as Card}
        language={pack.manifest.runner}
        progress={progress.cards[item.id]}
        height={height}
        padTop={padTop}
        padBottom={padBottom}
        showSwipeHint={i === 0}
        onAnswer={onAnswer}
      />
    );

  return (
    <View style={styles.root} onLayout={(e) => setHeight(Math.round(e.nativeEvent.layout.height))}>
      {height > 0 && startIndex !== null ? (
        <FlatList
          ref={listRef}
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          extraData={progress}
          pagingEnabled
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
          initialScrollIndex={startIndex}
          initialNumToRender={2}
          windowSize={5}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        />
      ) : null}

      <View style={[styles.header, { paddingTop: insets.top }]} pointerEvents="none">
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${Math.min(100, ((index + 1) / items.length) * 100)}%` }]} />
        </View>
        <View style={styles.headerRow}>
          <Text style={styles.packName} numberOfLines={1}>
            {pack.manifest.name}
            {currentTopic ? <Text style={styles.headerTopic}>{`  ·  ${currentTopic}`}</Text> : null}
          </Text>
          <Text style={styles.headerStats}>
            <Text style={{ color: colors.correct }}>✓ {counts.correct}</Text>
            {`   ${Math.min(index + 1, feed.length)}/${feed.length}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.background },
  track: { height: 3, backgroundColor: colors.surface },
  bar: { height: 3, backgroundColor: colors.accent },
  headerRow: {
    height: HEADER_HEIGHT - 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
  },
  packName: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '800' },
  headerTopic: { color: colors.textMuted, fontWeight: '600' },
  headerStats: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
});
