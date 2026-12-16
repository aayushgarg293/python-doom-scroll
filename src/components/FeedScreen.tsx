import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { answerOf } from '../engine/answer';
import { assignColors, buildFeed, cardMood, seriesPlaces, topicTitles } from '../engine/feed';
import { stats as countStats } from '../engine/progress';
import type { Card, Pack } from '../engine/types';
import { useProgress } from '../engine/useProgress';
import { packWords } from '../engine/words';
import { useSoundSetting } from '../sound';
import { colors, FALLBACK_COLORS, skinFor } from '../theme';
import { CardView } from './CardView';
import { EndCard } from './EndCard';
import { PackProvider } from './PackContext';
import { Pager, type PagerHandle } from './Pager';

const native = Platform.OS !== 'web';

/**
 * The full-screen, swipe-up feed for one pack. Its progress and resume point
 * are the pack's own. `onExit` goes back to the pack picker (also on Android's
 * back gesture); without it there's no way out, as with a single pack.
 */
export function FeedScreen({ pack, onExit }: { pack: Pack; onExit?: () => void }) {
  const insets = useSafeAreaInsets();
  const look = useMemo(() => ({ pack, words: packWords(pack.manifest) }), [pack]);
  const feed = useMemo(() => buildFeed(pack), [pack]);
  const titles = useMemo(() => topicTitles(pack), [pack]);
  const series = useMemo(() => seriesPlaces(pack), [pack]);
  const cardColors = useMemo(() => assignColors(feed, pack, FALLBACK_COLORS), [feed, pack]);
  const { progress, loaded, resumeCardId, seen, answer, reset } = useProgress(pack.manifest.id);
  const { soundOn, toggleSound } = useSoundSetting();

  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState<number | null>(null);
  // Right answers in a row, and the best run, for this session.
  const [bestCombo, setBestCombo] = useState(0);
  const comboRef = useRef(0);
  const pagerRef = useRef<PagerHandle>(null);

  // Where to open: the card on screen last time (worked out once, after loading).
  const startIndex = useMemo(
    () => (loaded ? Math.max(0, feed.findIndex((c) => c.id === resumeCardId)) : null),
    [loaded, feed, resumeCardId],
  );
  const current = index ?? startIndex ?? 0;

  // The opening card counts as seen (and today counts for the streak) even before any swipe.
  useEffect(() => {
    const first = startIndex !== null ? feed[startIndex] : undefined;
    if (first) seen(first.id);
  }, [startIndex, feed, seen]);

  const onPageSelected = useCallback(
    (i: number) => {
      setIndex(i);
      const card = feed[i];
      if (card) seen(card.id);
      if (native) Haptics.selectionAsync().catch(() => undefined);
    },
    [feed, seen],
  );

  const onAnswer = useCallback(
    (card: Card, option: string) => {
      answer(card, option);
      const right = option === answerOf(card);
      comboRef.current = right ? comboRef.current + 1 : 0;
      setBestCombo((best) => Math.max(best, comboRef.current));
      if (native) {
        Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(
          () => undefined,
        );
      }
      return comboRef.current;
    },
    [answer],
  );

  useEffect(() => {
    if (!onExit) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onExit();
      return true;
    });
    return () => sub.remove();
  }, [onExit]);

  const counts = useMemo(() => countStats(progress), [progress]);
  const streak = progress.streak?.days ?? 0;
  const currentCard = feed[current];
  const statusBar = currentCard
    ? skinFor(cardMood(currentCard, pack), cardColors.get(currentCard.id) ?? 'haldi').statusBar
    : 'light';

  const renderPage = (i: number, near: boolean) => {
    if (!near) return <View style={{ height }} />;
    const card = feed[i];
    if (!card) {
      return (
        <EndCard
          height={height}
          insetTop={insets.top}
          insetBottom={insets.bottom}
          total={feed.length}
          stats={counts}
          streak={streak}
          bestCombo={bestCombo}
          active={i === current}
          packName={pack.manifest.name}
          onPacks={onExit}
          onBackToTop={() => pagerRef.current?.goTo(0)}
          onReset={() => {
            reset();
            pagerRef.current?.goTo(0);
          }}
        />
      );
    }
    return (
      <CardView
        card={card}
        language={pack.manifest.runner}
        progress={progress.cards[card.id]}
        colorKey={cardColors.get(card.id) ?? 'haldi'}
        mood={cardMood(card, pack)}
        position={i + 1}
        total={feed.length}
        topicTitle={titles.get(card.topic) ?? ''}
        series={series.get(card.id)}
        image={card.image !== undefined ? pack.images?.[card.image] : undefined}
        streak={streak}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onPacks={onExit}
        active={i === current}
        height={height}
        insetTop={insets.top}
        insetBottom={insets.bottom}
        showSwipeHint={i === 0}
        onAnswer={onAnswer}
      />
    );
  };

  return (
    <PackProvider value={look}>
      <View style={styles.root} onLayout={(e) => setHeight(Math.round(e.nativeEvent.layout.height))}>
        <StatusBar style={statusBar} animated />
        {height > 0 && startIndex !== null ? (
          <Pager
            ref={pagerRef}
            count={feed.length + 1}
            height={height}
            initialPage={startIndex}
            current={current}
            renderPage={renderPage}
            onPageSelected={onPageSelected}
          />
        ) : null}
      </View>
    </PackProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
