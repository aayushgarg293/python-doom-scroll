import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { assignColors, buildFeed, cardMood, topicTitles } from '../engine/feed';
import { clockText, drawRound, durationText, mockSettings, roundResults, type RoundResult } from '../engine/mock';
import { saveRound } from '../engine/saveRound';
import { packColors } from '../engine/summary';
import type { Card, MockSettings, Pack } from '../engine/types';
import { useProgress } from '../engine/useProgress';
import { packWords } from '../engine/words';
import palette from '../palette.json';
import { useSoundSetting } from '../sound';
import { cream, FALLBACK_COLORS, fonts, ink, paletteHex, skinFor } from '../theme';
import { CardView } from './CardView';
import { Doodle } from './Doodle';
import { PackProvider } from './PackContext';
import { Texture } from './Texture';

const native = Platform.OS !== 'web';
/** Room under each card for the "Skip" button. */
const SKIP_BAR = 52;
/** A short pause after an answer before the next card, so the tap registers. */
const NEXT_DELAY_MS = 380;

const textOn = (key: string) => ((palette as Record<string, { text: string }>)[key]?.text === 'dark' ? ink : cream);

/**
 * A mock round for one pack: a few cards against a clock, no verdicts until
 * the end, then a score page. Answers also count in the pack's progress.
 */
export function MockRound({ pack, onExit }: { pack: Pack; onExit: () => void }) {
  const settings = mockSettings(pack);
  const { progress, loaded, answer } = useProgress(pack.manifest.id);
  // Each new round draws afresh from the latest progress.
  const [attempt, setAttempt] = useState(0);
  const look = useMemo(() => ({ pack, words: packWords(pack.manifest) }), [pack]);
  if (!settings || !loaded) return <View style={styles.blank} />;
  return (
    <PackProvider value={look}>
      <Round
        key={attempt}
        pack={pack}
        settings={settings}
        drawFrom={progress}
        onAnswer={answer}
        onAgain={() => setAttempt((a) => a + 1)}
        onExit={onExit}
      />
    </PackProvider>
  );
}

interface RoundProps {
  pack: Pack;
  settings: MockSettings;
  drawFrom: Parameters<typeof drawRound>[1];
  onAnswer: (card: Card, chosen: string) => void;
  onAgain: () => void;
  onExit: () => void;
}

function Round({ pack, settings, drawFrom, onAnswer, onAgain, onExit }: RoundProps) {
  const insets = useSafeAreaInsets();
  const { soundOn, toggleSound } = useSoundSetting();
  // Drawn once, when the round starts.
  const [cards] = useState(() => drawRound(pack, drawFrom, settings.cards));
  const [startedAt] = useState(() => Date.now());
  const limitMs = settings.minutes * 60000;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [clock, setClock] = useState(() => clockText(limitMs));
  const [height, setHeight] = useState(0);
  const answersRef = useRef(answers);
  const endedRef = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const feedColors = useMemo(() => assignColors(buildFeed(pack), pack, FALLBACK_COLORS), [pack]);
  const titles = useMemo(() => topicTitles(pack), [pack]);

  const finish = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (endedRef.current !== null) return;
    const now = Date.now();
    endedRef.current = now;
    setEndedAt(now);
    if (cards.length === 0) return;
    const results = roundResults(cards, answersRef.current);
    const seconds = Math.round(Math.min(now - startedAt, limitMs) / 1000);
    void saveRound(pack.manifest.id, { at: now, correct: results.filter((r) => r === 'right').length, total: cards.length, seconds });
  }, [cards, startedAt, limitMs, pack]);

  // The clock: checked every second, but its text only changes once a minute.
  useEffect(() => {
    if (endedAt !== null) return undefined;
    const tick = setInterval(() => {
      const left = limitMs - (Date.now() - startedAt);
      if (left <= 0) finish();
      else setClock(clockText(left));
    }, 1000);
    return () => clearInterval(tick);
  }, [endedAt, limitMs, startedAt, finish]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const next = useCallback(() => {
    if (index + 1 >= cards.length) finish();
    else setIndex(index + 1);
  }, [index, cards.length, finish]);

  const onCardAnswer = useCallback(
    (card: Card, option: string) => {
      if (answersRef.current[card.id] !== undefined || endedRef.current !== null) return 0;
      answersRef.current = { ...answersRef.current, [card.id]: option };
      setAnswers(answersRef.current);
      onAnswer(card, option);
      if (native) Haptics.selectionAsync().catch(() => undefined);
      timer.current = setTimeout(next, NEXT_DELAY_MS);
      return 0;
    },
    [onAnswer, next],
  );

  const [reviewing, setReviewing] = useState<number | null>(null);
  // Answers given to skipped cards while looking back: they count in progress, not in the score.
  const [later, setLater] = useState<Record<string, string>>({});
  const onReviewAnswer = useCallback(
    (card: Card, option: string) => {
      setLater((l) => ({ ...l, [card.id]: option }));
      onAnswer(card, option);
      return 0;
    },
    [onAnswer],
  );

  // Android's back gesture: ends the round, closes a card being looked back at, or leaves.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (endedAt === null) finish();
      else if (reviewing !== null) setReviewing(null);
      else onExit();
      return true;
    });
    return () => sub.remove();
  }, [endedAt, reviewing, finish, onExit]);

  const shown = endedAt === null ? cards[index] : reviewing !== null ? cards[reviewing] : undefined;
  const colorKey = shown ? feedColors.get(shown.id) ?? 'haldi' : 'haldi';
  const mood = shown ? cardMood(shown, pack) : undefined;
  const skin = skinFor(mood, colorKey, pack.manifest.labels);

  if (cards.length === 0) {
    return <ScorePage pack={pack} cards={cards} results={[]} seconds={0} settings={settings} onOpen={() => undefined} onAgain={onAgain} onExit={onExit} insets={insets} />;
  }

  let page;
  if (shown) {
    const chosen = endedAt === null ? undefined : answers[shown.id] ?? later[shown.id];
    const place = endedAt === null ? index : reviewing!;
    page = height > 0 ? (
      <>
        <CardView
          key={`${shown.id}-${endedAt === null ? 'round' : 'review'}`}
          card={shown}
          language={pack.manifest.runner}
          progress={chosen !== undefined ? { seen: true, chosen } : undefined}
          colorKey={colorKey}
          mood={mood}
          position={place + 1}
          total={cards.length}
          topicTitle={titles.get(shown.topic) ?? ''}
          streak={0}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onPacks={endedAt === null ? finish : () => setReviewing(null)}
          active
          height={height}
          insetTop={insets.top}
          insetBottom={insets.bottom + (endedAt === null ? SKIP_BAR : 0)}
          showSwipeHint={false}
          onAnswer={endedAt === null ? onCardAnswer : onReviewAnswer}
          blind={endedAt === null}
          clock={endedAt === null ? clock : undefined}
        />
        {endedAt === null ? (
          <Pressable
            onPress={next}
            style={[styles.skip, { bottom: insets.bottom + 8 }]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Skip this card"
          >
            <Text style={[styles.skipText, { color: skin.ink, fontFamily: skin.textFont }]}>
              {answers[shown.id] !== undefined ? 'Saved' : index + 1 < cards.length ? 'Skip this one →' : 'Skip and finish →'}
            </Text>
          </Pressable>
        ) : null}
      </>
    ) : null;
  } else {
    const seconds = Math.round(Math.min((endedAt ?? startedAt) - startedAt, limitMs) / 1000);
    page = (
      <ScorePage
        pack={pack}
        cards={cards}
        results={roundResults(cards, answers)}
        seconds={seconds}
        settings={settings}
        onOpen={setReviewing}
        onAgain={onAgain}
        onExit={onExit}
        insets={insets}
      />
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: shown ? skin.background : ink }]} onLayout={(e) => setHeight(Math.round(e.nativeEvent.layout.height))}>
      <StatusBar style={shown ? skin.statusBar : 'light'} animated />
      {page}
    </View>
  );
}

const MARK: Record<RoundResult, string> = { right: '✓', wrong: '✗', skipped: '–' };
const MARK_WORD: Record<RoundResult, string> = { right: 'right', wrong: 'wrong', skipped: 'skipped' };

interface ScoreProps {
  pack: Pack;
  cards: Card[];
  results: RoundResult[];
  seconds: number;
  settings: MockSettings;
  onOpen: (index: number) => void;
  onAgain: () => void;
  onExit: () => void;
  insets: { top: number; bottom: number };
}

/** The end of a round: the score, the time used, and every card to look back at. */
function ScorePage({ pack, cards, results, seconds, settings, onOpen, onAgain, onExit, insets }: ScoreProps) {
  const [main, second = main, third = second] = packColors(pack, FALLBACK_COLORS);
  const fg = textOn(main!);
  const right = results.filter((r) => r === 'right').length;
  const titles = topicTitles(pack);
  const markColor: Record<RoundResult, string> = { right: paletteHex('mint'), wrong: paletteHex('sindoor'), skipped: `${fg}55` };
  return (
    <ScrollView
      style={{ backgroundColor: paletteHex(main!) }}
      contentContainerStyle={[styles.score, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28 }]}
    >
      <Texture kind="grain" />
      <View style={styles.scoreTop}>
        <Text style={[styles.kicker, { color: fg }]}>mock round, done</Text>
        <Doodle name="star" size={56} color={fg} play />
      </View>
      {cards.length === 0 ? (
        <Text style={[styles.lead, { color: fg }]}>No cards to ask yet. Read a few cards in the feed first.</Text>
      ) : (
        <>
          <Text style={[styles.big, { color: fg }]} accessibilityLabel={`${right} of ${cards.length} right`}>
            {right} of {cards.length}
          </Text>
          <Text style={[styles.lead, { color: fg }]}>
            right, in {durationText(seconds)} of your {settings.minutes} minutes.
          </Text>
          <Text style={[styles.hint, { color: fg }]}>Tap a card to see its answer and why.</Text>
          <View style={styles.rows}>
            {cards.map((c, i) => (
              <Pressable
                key={c.id}
                onPress={() => onOpen(i)}
                accessibilityRole="button"
                accessibilityLabel={`Card ${i + 1}, ${MARK_WORD[results[i]!]}: ${c.hook}`}
                style={({ pressed }) => [styles.row, { backgroundColor: cream, borderColor: ink }, pressed && styles.pressed]}
              >
                <View style={[styles.mark, { backgroundColor: markColor[results[i]!] }]}>
                  <Text style={styles.markText}>{MARK[results[i]!]}</Text>
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTopic} numberOfLines={1}>
                    {(titles.get(c.topic) ?? '').toUpperCase()}
                  </Text>
                  <Text style={styles.rowHook} numberOfLines={2}>
                    {c.hook}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </>
      )}
      <Pressable
        onPress={onAgain}
        accessibilityRole="button"
        style={({ pressed }) => [styles.primary, { backgroundColor: paletteHex(third!), boxShadow: `4px 4px 0px ${ink}` }, pressed && styles.pressed]}
      >
        <Text style={[styles.primaryText, { color: textOn(third!) }]}>Another round</Text>
      </Pressable>
      <Pressable
        onPress={onExit}
        accessibilityRole="button"
        style={({ pressed }) => [styles.other, { borderColor: fg, backgroundColor: paletteHex(second!) }, pressed && styles.pressed]}
      >
        <Text style={[styles.otherText, { color: textOn(second!) }]}>Back to the packs</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: ink },
  root: { flex: 1 },
  skip: { position: 'absolute', alignSelf: 'center', minHeight: 40, paddingHorizontal: 18, justifyContent: 'center' },
  skipText: { fontSize: 16, textDecorationLine: 'underline' },
  score: { paddingHorizontal: 24 },
  scoreTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontFamily: fonts.hand, fontSize: 20, transform: [{ rotate: '-2deg' }] },
  big: { fontFamily: fonts.display, fontSize: 72, lineHeight: 76, letterSpacing: -2.5, marginTop: 8 },
  lead: { fontFamily: fonts.text, fontSize: 18, lineHeight: 25 },
  hint: { fontFamily: fonts.hand, fontSize: 17, marginTop: 18, opacity: 0.85 },
  rows: { gap: 10, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2.5, borderRadius: 14, padding: 10 },
  mark: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  markText: { color: ink, fontFamily: fonts.display, fontSize: 18 },
  rowText: { flex: 1 },
  rowTopic: { color: ink, fontFamily: fonts.display, fontSize: 11, letterSpacing: 1, opacity: 0.7 },
  rowHook: { color: ink, fontFamily: fonts.text, fontSize: 16, lineHeight: 21 },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }], boxShadow: 'none' },
  primary: { marginTop: 26, borderWidth: 3, borderColor: ink, borderRadius: 999, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontFamily: fonts.display, fontSize: 18 },
  other: { marginTop: 12, borderWidth: 2.5, borderRadius: 999, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  otherText: { fontFamily: fonts.display, fontSize: 17 },
});
