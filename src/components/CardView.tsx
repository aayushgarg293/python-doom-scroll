import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { Image, LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';

import { answerOf, bugLine } from '../engine/answer';
import type { SeriesPlace } from '../engine/feed';
import { mainFileName } from '../engine/highlight';
import { chartHeight } from '../engine/chart';
import { memoryHeight } from '../engine/memory';
import { isBrowserCard } from '../engine/page';
import type { CardProgress } from '../engine/progress';
import { tablesFor } from '../engine/table';
import type { Card, CardType, Mood } from '../engine/types';
import { playSound } from '../sound';
import { fonts, skinFor, type Skin } from '../theme';
import { AnswerOptions } from './AnswerOptions';
import { BugCode } from './BugCode';
import { ChartBlock } from './ChartBlock';
import { OrderLines } from './OrderLines';
import { usePackLook } from './PackContext';
import { PickCode } from './PickCode';
import { TablesBlock } from './ResultTable';
import { CardHeader } from './CardHeader';
import { CodeBlock, FileLabel, FilesBlock, hasModule, MypyBlock, OutputBlock, PageBlock, PytestBlock, TracebackBlock } from './CodeBlock';
import { Doodle } from './Doodle';
import { MemoryBlock } from './MemoryBlock';
import { RichText } from './RichText';
import { Texture } from './Texture';
import { TraceTable } from './TraceTable';
import { TrueFalse } from './TrueFalse';
import { Verdict } from './Verdict';

/** Below this page height, cards use smaller type so the longest ones still fit. */
const COMPACT_BELOW = 760;

const DEFAULT_DOODLE: Record<CardType, string> = {
  fact: 'star',
  syntax: 'idea',
  predict: 'question',
  quiz: 'question',
  truefalse: 'speech',
  bug: 'bug',
  order: 'arrow',
  pick: 'tick',
  cover: 'sparkle',
  trace: 'squiggle',
};

export interface CardViewProps {
  card: Card;
  language?: string;
  progress?: CardProgress;
  colorKey: string;
  mood?: Mood;
  /** 1-based place in the feed, and the feed's length. */
  position: number;
  total: number;
  topicTitle: string;
  /** A cover card's illustration, as a bundled image source. */
  image?: unknown;
  /** Where this card sits in its mini-project series, if it's a part of one. */
  series?: SeriesPlace;
  streak: number;
  soundOn: boolean;
  onToggleSound: () => void;
  /** This card is the one on screen: its doodles draw in. */
  active: boolean;
  height: number;
  insetTop: number;
  insetBottom: number;
  showSwipeHint: boolean;
  /** Saves the answer and returns the right-answers-in-a-row count. */
  onAnswer: (card: Card, option: string) => number;
  /** Back to the pack picker (shown in the header when there's more than one pack). */
  onPacks?: () => void;
}

/**
 * Roughly how much taller a card gets once its hidden part shows (the verdict
 * after an answer, or the body behind "Explain it"). Cards are placed so this
 * space is already free below them: revealing never pushes anything up.
 */
function revealSpace(card: Card, answered: boolean, expanded: boolean, width: number, compact: boolean): number {
  const charsPerLine = Math.max(20, (width - 48) / (compact ? 8.4 : 9.4));
  const lineHeight = compact ? 22 : 25;
  const lines = (text?: string) => (text ? Math.ceil(text.length / charsPerLine) : 0);
  if (card.type === 'bug') {
    if (answered) return 0;
    // The fixed line and the verdict replace the "tap the line" hint.
    const verdict = 18 + 40 + 8 + lines(card.explanation) * lineHeight + (card.body ? 36 : 0);
    // A picture of memory with the fix in place shows under the fix.
    const memory = card.memory ? memoryHeight(card.memory, width, compact) : 0;
    return Math.max(0, verdict + memory + (compact ? 64 : 72) - 32);
  }
  if (card.type === 'order') {
    if (answered) return 0;
    // The verdict, what the program prints, and (after a wrong order) the right order.
    const lineCount = (card.code ?? '').split('\n').length;
    const outputLines = Math.max(1, (card.output ?? '').split('\n').length);
    const verdict = 18 + 40 + 8 + lines(card.explanation) * lineHeight + (card.body ? 36 : 0);
    return verdict + 80 + 44 + lineCount * (compact ? 20 : 24) + (outputLines - 1) * (compact ? 19 : 22) - 30;
  }
  if (card.type === 'pick') {
    if (answered) return 0;
    // The verdict and what both snippets print replace the "tap one" hint.
    const verdict = 18 + 40 + 8 + lines(card.explanation) * lineHeight + (card.body ? 36 : 0);
    return Math.max(0, verdict + (card.output !== undefined ? 8 + 23 * card.output.split('\n').length : 0) - 34);
  }
  const answerable = card.type === 'predict' || card.type === 'quiz' || card.type === 'truefalse' || card.type === 'trace';
  if (answerable) {
    if (answered) return 0;
    const verdict = 18 + 40 + 8 + lines(card.explanation) * lineHeight + (card.error ? 30 : 0) + (card.body ? 36 : 0);
    // A predict card shows Python's own error message (and pytest's or mypy's report) once answered; earlier it would give the answer away.
    const shown = card.type === 'predict' ? [card.traceback, card.pytest, card.mypy].filter((r): r is string => !!r) : [];
    const traceback =
      shown.reduce((h, r) => h + tracebackHeight(r, width, compact), 0) +
      (card.type === 'predict' && card.memory ? memoryHeight(card.memory, width, compact) : 0) +
      (card.type === 'predict' && card.page ? pageHeight(card.page, compact) : 0) +
      (card.type === 'predict' && card.chart ? chartHeight(card.chart, compact) : 0);
    // The traceback replaces the "Python stops with…" line.
    if (traceback) return verdict - (card.error && card.traceback ? 30 : 0) + traceback;
    // A true/false card drops its buttons and hint when answered, which frees some room.
    return Math.max(0, card.type === 'truefalse' ? verdict - 112 : verdict);
  }
  if (card.body && !expanded) {
    const body = 22 + lines(card.body) * (compact ? 23 : 27);
    return Math.max(0, body - 74);
  }
  return 0;
}

/** Roughly how tall a browser card's "the page now" block is: its label, then its lines of HTML. */
function pageHeight(page: string, compact: boolean): number {
  return 12 + 20 + 28 + page.split('\n').length * (compact ? 20 : 24);
}

/** Roughly how tall a card's traceback block is, its long lines wrapped. */
function tracebackHeight(traceback: string, width: number, compact: boolean): number {
  const perLine = Math.max(20, Math.floor((width - 48 - 29) / (compact ? 7.2 : 7.8)));
  const rows = traceback.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / perLine)), 0);
  return (compact ? 10 : 14) + 20 + 17 + rows * (compact ? 17 : 19);
}

/** Hook size by length, so short hooks shout and long ones still fit. */
function hookSize(card: Card, skin: Skin, compact: boolean): number {
  const n = card.hook.length;
  let size = n <= 32 ? 42 : n <= 48 ? 38 : n <= 64 ? 34 : 30;
  if (card.type === 'fact') size += 2;
  if (card.type === 'truefalse') size = n <= 48 ? 32 : 28;
  size *= skin.hookScale;
  return Math.round(compact ? size * 0.8 : size);
}

function CardViewInner(props: CardViewProps) {
  const { card, language, progress, colorKey, mood, height, insetTop, insetBottom, active, onAnswer } = props;
  const { pack } = usePackLook();
  const labels = pack.manifest.labels;
  const skin = useMemo(() => skinFor(mood, colorKey, labels), [mood, colorKey, labels]);
  // A dataset pack's tables that this card's code works on, shown above the code.
  const tables = useMemo(() => tablesFor(card, pack), [card, pack]);
  const compact = height < COMPACT_BELOW;
  const [expanded, setExpanded] = useState(false);
  // Answers given while this card is on screen animate; ones restored from an earlier visit don't.
  const [freshAnswer, setFreshAnswer] = useState(false);
  const [combo, setCombo] = useState(0);
  // Safety net for small screens: if a card is still too tall, it scrolls on its own.
  const [boxHeight, setBoxHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const overflow = boxHeight > 0 && contentHeight > boxHeight + 1;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { width } = useWindowDimensions();
  // The content's height and free space below it, measured once when the card first lays out.
  // Its top position is fixed from then on.
  const [placement, setPlacement] = useState<{ content: number; reserve: number } | null>(null);

  const isFact = card.type === 'fact';
  const isTryIt = card.tags?.includes('try-it') ?? false;
  const chosen = progress?.chosen;
  const answered = chosen !== undefined;
  const correct = answered && chosen === answerOf(card);
  const size = hookSize(card, skin, compact);
  const doodle = card.doodle ?? (isTryIt ? 'rocket' : DEFAULT_DOODLE[card.type]);
  // A browser card's code runs on a page, so its crash messages are the browser console's.
  const browser = isBrowserCard(card);
  const consoleSays = browser ? 'The console says' : undefined;
  // The pack's language as readers see it ("python" → "Python"), for the version stamp.
  const languageName = language ? language[0]!.toUpperCase() + language.slice(1) : '';
  // A bare number ("3.13") is the language's version; a stamp that names a library ("pandas 3.1") stands as it is.
  const stamp = card.version ? (/^[0-9]/.test(card.version) ? `${languageName} ${card.version}` : card.version) : '';
  const pixel = skin.name === 'arcade';
  // A little above the middle of the screen, counting the space the reveal will need.
  const topPad =
    placement && boxHeight > 0 ? Math.max(16, Math.round((boxHeight - placement.content - placement.reserve) * 0.42)) : 16;

  const answer = useCallback(
    (option: string) => {
      const right = option === answerOf(card);
      playSound(card.type === 'truefalse' ? 'whoosh' : skin.sounds.tap);
      playSound(right ? skin.sounds.right : skin.sounds.wrong, card.type === 'truefalse' ? 150 : 90);
      // The verdict grows the card; glide everything into its new place instead of jumping.
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setFreshAnswer(true);
      setCombo(onAnswer(card, option));
    },
    [card, skin, onAnswer],
  );

  const expand = () => {
    playSound(skin.sounds.open);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(true);
  };

  const tablesBlock = tables.length ? <TablesBlock tables={tables} skin={skin} compact={compact} /> : null;
  const quirk = card.quirk ? (
    <View style={[styles.quirk, { borderColor: skin.ink }]}>
      <Text style={[styles.quirkText, { color: skin.ink, fontFamily: skin.textFont }]}>
        <Text style={[styles.quirkLabel, { fontFamily: fonts.display }]}>HEADS-UP </Text>
        {card.quirk}
      </Text>
    </View>
  ) : null;

  const note = card.note ? (
    <View style={[styles.note, { backgroundColor: skin.note.bg }]}>
      <Text style={[styles.noteText, { color: skin.note.text }]}>{card.note}</Text>
    </View>
  ) : null;

  return (
    <View style={[styles.page, { height, backgroundColor: skin.background }]}>
      <Texture kind={skin.texture} />
      <View style={[styles.inner, { paddingTop: insetTop + 8, paddingBottom: insetBottom + 14 }]}>
        <CardHeader
          skin={skin}
          topicTitle={props.topicTitle}
          position={props.position}
          total={props.total}
          streak={props.streak}
          soundOn={props.soundOn}
          onToggleSound={props.onToggleSound}
          onPacks={props.onPacks}
        />
        <ScrollView
          ref={scrollRef}
          style={styles.scroller}
          contentContainerStyle={[styles.content, { paddingTop: topPad, opacity: placement && boxHeight > 0 ? 1 : 0 }]}
          scrollEnabled={overflow}
          nestedScrollEnabled
          showsVerticalScrollIndicator={overflow}
          onLayout={(e) => setBoxHeight(e.nativeEvent.layout.height)}
          onContentSizeChange={(_, h) => {
            // A newly shown answer or explanation on an overflowing card: bring it into view.
            if (h > contentHeight && contentHeight > 0 && h > boxHeight) scrollRef.current?.scrollToEnd({ animated: true });
            setContentHeight(h);
          }}
        >
          <View
            onLayout={(e) => {
              const h = e.nativeEvent.layout.height;
              setPlacement((p) => p ?? { content: h, reserve: revealSpace(card, answered, expanded, width, compact) });
            }}
          >
            {isFact ? (
              <Doodle
                name={doodle}
                size={compact ? 84 : 112}
                color={skin.doodle}
                play={active}
                duration={900}
                strokeWidth={2.6}
                style={[styles.heroDoodle, pixel && styles.glow]}
              />
            ) : null}

            {props.series ? <SeriesStrip place={props.series} skin={skin} /> : null}

            <View style={styles.labelRow}>
              <Label skin={skin} text={isTryIt ? skin.labels['try-it'] : skin.labels[card.type]} />
              {card.version ? (
                // What this card prints is true of one version of the language; the stamp says which, in the doodle's corner.
                <Text
                  style={[styles.versionStamp, { color: skin.ink, borderColor: skin.ink }, pixel && styles.versionStampPixel]}
                  accessibilityLabel={`Checked on ${stamp}`}
                >
                  {pixel ? stamp.toUpperCase() : `on ${stamp}`}
                </Text>
              ) : null}
              {!isFact && !card.version ? <Doodle name={doodle} size={compact ? 40 : 50} color={skin.doodle} play={active} delay={150} /> : null}
            </View>

            {card.type !== 'truefalse' ? (
              <Text
                style={[
                  styles.hook,
                  {
                    color: skin.ink,
                    fontFamily: skin.hookFont,
                    fontSize: size,
                    lineHeight: Math.round(size * (skin.hookFont === fonts.serif ? 1.12 : 1.04)),
                  },
                  skin.hookGlow ? { textShadowColor: skin.hookGlow, textShadowRadius: 16 } : null,
                ]}
              >
                {card.hook}
              </Text>
            ) : null}

            {card.files && !card.code ? (
              // Files a hidden proof uses (true/false), shown even when the card has no code.
              <View style={[styles.block, compact && styles.blockCompact]}>
                <FilesBlock files={card.files} skin={skin} language={language} compact={compact} />
              </View>
            ) : null}

            {tablesBlock && !card.code ? <View style={[styles.block, compact && styles.blockCompact]}>{tablesBlock}</View> : null}

            {card.type === 'order' ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                {card.files ? <FilesBlock files={card.files} skin={skin} language={language} compact={compact} /> : null}
                {tablesBlock}
                <OrderLines card={card} skin={skin} language={language} chosen={chosen} onAnswer={answer} compact={compact} note={note} />
              </View>
            ) : card.type === 'pick' ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                {card.files ? <FilesBlock files={card.files} skin={skin} language={language} compact={compact} /> : null}
                <PickCode card={card} skin={skin} language={language} chosen={chosen} onAnswer={answer} compact={compact} note={note} />
              </View>
            ) : card.type === 'bug' ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                {card.files ? <FilesBlock files={card.files} skin={skin} language={language} compact={compact} /> : null}
                {tablesBlock}
                <BugCode card={card} skin={skin} language={language} chosen={chosen} onAnswer={answer} compact={compact} note={note} active={active} />
              </View>
            ) : card.code ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                {card.files ? <FilesBlock files={card.files} skin={skin} language={language} compact={compact} /> : null}
                {tablesBlock}
                {hasModule(card.files) ? (
                  <FileLabel
                    name={mainFileName(language)}
                    skin={skin}
                    extra={card.pytest ? 'the code the tests check' : browser ? "the page's script" : 'the one you run'}
                  />
                ) : null}
                {card.before ? (
                  // A refactor: the old code, dimmed, above the new one. Both print the same.
                  <>
                    <View style={styles.before}>
                      <Text style={[styles.stepLabel, { color: skin.inkSoft }]}>BEFORE</Text>
                      <CodeBlock code={card.before} skin={skin} language={language} compact />
                    </View>
                    <Text style={[styles.stepLabel, styles.afterLabel, { color: skin.ink }]}>AFTER: SAME OUTPUT, CLEANER</Text>
                  </>
                ) : null}
                <CodeBlock
                  code={card.code}
                  skin={skin}
                  language={language}
                  stdin={card.stdin}
                  actions={card.actions}
                  added={card.added}
                  compact={compact}
                />
                {note}
                {card.type === 'trace' ? <TraceTable card={card} skin={skin} chosen={chosen} compact={compact} /> : null}
                {card.type === 'syntax' && card.traceback ? (
                  <>
                    {/* Whatever printed before the crash, then Python's message, as in a terminal. */}
                    {card.output ? <OutputBlock output={card.output} skin={skin} compact={compact} /> : null}
                    <TracebackBlock traceback={card.traceback} skin={skin} compact={compact} says={consoleSays} />
                  </>
                ) : card.type === 'syntax' && !((card.pytest || card.mypy || card.page || card.chart) && card.output === undefined) ? (
                  <OutputBlock
                    output={card.output}
                    error={card.error}
                    skin={skin}
                    compact={compact}
                    label={card.seed !== undefined ? 'ONE POSSIBLE RUN' : undefined}
                  />
                ) : null}
                {card.pytest && (card.type === 'syntax' || card.type === 'quiz') ? (
                  <PytestBlock report={card.pytest} skin={skin} compact={compact} />
                ) : null}
                {card.mypy && (card.type === 'syntax' || card.type === 'quiz') ? (
                  <MypyBlock report={card.mypy} skin={skin} compact={compact} />
                ) : null}
                {card.traceback && (card.type === 'quiz' || card.type === 'truefalse') ? (
                  <TracebackBlock traceback={card.traceback} skin={skin} compact={compact} says={consoleSays} />
                ) : null}
                {card.page && (card.type === 'syntax' || card.type === 'quiz' || card.type === 'truefalse') ? (
                  <PageBlock page={card.page} skin={skin} compact={compact} />
                ) : null}
                {card.memory && (card.type === 'syntax' || card.type === 'quiz' || card.type === 'truefalse') ? (
                  <MemoryBlock picture={card.memory} skin={skin} language={language} compact={compact} />
                ) : null}
                {card.chart && (card.type === 'syntax' || card.type === 'quiz' || card.type === 'truefalse') ? (
                  <ChartBlock chart={card.chart} skin={skin} compact={compact} play={active} />
                ) : null}
              </View>
            ) : null}

            {quirk}

            {card.type === 'truefalse' ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                <TrueFalse card={card} skin={skin} chosen={chosen} size={size} compact={compact} onAnswer={answer} />
                {/* The note tucks up under what is above it; leave room so it clears the drag hint. */}
                {!card.code && note ? <View style={styles.noteGap}>{note}</View> : null}
              </View>
            ) : null}

            {card.type === 'predict' || card.type === 'quiz' || card.type === 'trace' ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                {!card.code ? note : null}
                <AnswerOptions card={card} skin={skin} chosen={chosen} onAnswer={answer} compact={compact} />
              </View>
            ) : null}

            {answered && (card.type === 'predict' || card.type === 'quiz' || card.type === 'truefalse' || card.type === 'bug' || card.type === 'order' || card.type === 'pick' || card.type === 'trace') ? (
              <Verdict
                cardId={card.id}
                skin={skin}
                correct={correct}
                answer={card.type === 'bug' ? `line ${bugLine(card)}` : card.type === 'order' ? undefined : card.answer}
                explanation={card.explanation}
                error={card.type === 'bug' || card.type === 'order' || card.type === 'pick' ? undefined : card.error}
                traceback={card.type === 'predict' ? card.traceback : undefined}
                says={consoleSays}
                page={card.type === 'predict' ? card.page : undefined}
                pytest={card.type === 'predict' ? card.pytest : undefined}
                mypy={card.type === 'predict' ? card.mypy : undefined}
                memory={card.type === 'predict' ? card.memory : undefined}
                chart={card.type === 'predict' ? card.chart : undefined}
                language={language}
                body={card.body}
                combo={freshAnswer ? combo : undefined}
                fresh={freshAnswer}
                compact={compact}
                onOpen={() => playSound(skin.sounds.open)}
              />
            ) : null}

            {card.type === 'cover' ? (
              <View style={[styles.block, compact && styles.blockCompact]}>
                {props.image !== undefined ? (
                  <View style={[styles.art, { borderColor: skin.sticker.border, boxShadow: `5px 5px 0px ${skin.sticker.shadow}` }]}>
                    <Image
                      source={props.image as number}
                      style={[styles.artImage, { height: Math.min(width - 72, compact ? 250 : 320) }]}
                      resizeMode="contain"
                      accessibilityIgnoresInvertColors
                    />
                  </View>
                ) : null}
                {card.body ? (
                  <RichText style={[styles.body, { color: skin.ink, fontFamily: skin.textFont }, compact && styles.bodyCompact]} skin={skin}>
                    {card.body}
                  </RichText>
                ) : null}
                <Text style={[styles.coverHint, { color: skin.inkSoft }]}>swipe up to begin ↑</Text>
              </View>
            ) : null}

            {(card.type === 'fact' || card.type === 'syntax') && card.body ? (
              expanded ? (
                <RichText style={[styles.body, { color: skin.ink, fontFamily: skin.textFont }, compact && styles.bodyCompact]} skin={skin}>
                  {card.body}
                </RichText>
              ) : (
                <Pressable
                  onPress={expand}
                  hitSlop={8}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.expand,
                    { backgroundColor: skin.button.bg },
                    pixel ? styles.expandPixel : null,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.expandText, { color: skin.button.text, fontFamily: skin.button.font }, pixel && styles.expandTextPixel]}>
                    {isFact ? skin.moreLabel : skin.explainLabel}
                  </Text>
                </Pressable>
              )
            ) : null}
          </View>
        </ScrollView>

        {props.showSwipeHint ? <Text style={[styles.swipeHint, { color: skin.inkSoft }]}>swipe up for the next card ↑</Text> : null}
      </View>
    </View>
  );
}

function Label({ skin, text }: { skin: Skin; text: string }) {
  if (skin.chip.outlined) {
    return (
      <Text style={[styles.chipOutlined, { color: skin.chip.text, borderColor: skin.chip.text, fontFamily: skin.chip.font }]}>{text}</Text>
    );
  }
  if (skin.name === 'arcade') {
    return <Text style={[styles.chipPixel, { color: skin.chip.text, fontFamily: skin.chip.font }]}>{text}</Text>;
  }
  return <Text style={[styles.chip, { backgroundColor: skin.chip.bg, color: skin.chip.text, fontFamily: skin.chip.font }]}>{text}</Text>;
}

/** "GUESS THE NUMBER · PART 2/5" and a dot per part, above a series card's label. */
function SeriesStrip({ place, skin }: { place: SeriesPlace; skin: Skin }) {
  const pixel = skin.name === 'arcade';
  const text = { color: skin.ink, fontFamily: pixel ? fonts.pixel : fonts.display };
  return (
    <View style={styles.series} accessibilityLabel={`${place.title}, part ${place.part} of ${place.of}`}>
      {/* The title may shorten on a narrow screen; the part number never does. */}
      <Text numberOfLines={1} style={[styles.seriesText, styles.seriesTitle, text, pixel && styles.seriesPixel]}>
        {place.title.toUpperCase()}
      </Text>
      <Text numberOfLines={1} style={[styles.seriesText, styles.seriesPart, text, pixel && styles.seriesPixel]}>
        PART {place.part}/{place.of}
      </Text>
      <View style={styles.dots}>
        {Array.from({ length: place.of }, (_, i) => (
          <View key={i} style={[styles.dot, { borderColor: skin.ink }, i < place.part && { backgroundColor: skin.ink }]} />
        ))}
      </View>
    </View>
  );
}

export const CardView = memo(CardViewInner);

const styles = StyleSheet.create({
  page: { overflow: 'hidden' },
  inner: { flex: 1, paddingHorizontal: 24 },
  scroller: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: 40 },
  heroDoodle: { marginBottom: 10, marginLeft: -6 },
  glow: { filter: 'drop-shadow(0px 0px 6px rgba(52,230,255,0.8))' },
  series: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  seriesText: { fontSize: 12, letterSpacing: 1.2 },
  seriesTitle: { flexShrink: 1 },
  seriesPart: { flexShrink: 0 },
  seriesPixel: { fontSize: 9, lineHeight: 14 },
  dots: { flexDirection: 'row', gap: 5 },
  dot: { width: 9, height: 9, borderRadius: 5, borderWidth: 1.5 },
  versionStamp: { fontFamily: fonts.hand, fontSize: 15, borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 10, paddingTop: 1, transform: [{ rotate: '-3deg' }] },
  versionStampPixel: { fontFamily: fonts.pixel, fontSize: 8, paddingTop: 4, paddingBottom: 3, transform: [] },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, minHeight: 40 },
  chip: { fontSize: 13, letterSpacing: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, overflow: 'hidden' },
  chipOutlined: { fontSize: 18, borderWidth: 2.5, borderRadius: 999, paddingHorizontal: 14, paddingTop: 2, transform: [{ rotate: '-4deg' }] },
  chipPixel: { fontSize: 11, lineHeight: 18, textShadowColor: 'rgba(57,255,136,0.7)', textShadowRadius: 10 },
  hook: { letterSpacing: -0.6 },
  block: { marginTop: 22 },
  before: { opacity: 0.75 },
  stepLabel: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 6 },
  afterLabel: { marginTop: 12 },
  blockCompact: { marginTop: 14 },
  note: {
    alignSelf: 'flex-end',
    marginTop: -14,
    marginRight: -4,
    paddingHorizontal: 10,
    borderRadius: 6,
    transform: [{ rotate: '-4deg' }],
    zIndex: 3,
  },
  noteGap: { paddingTop: 18 },
  noteText: { fontFamily: fonts.hand, fontSize: 17, lineHeight: 26 },
  art: {
    marginTop: 4,
    padding: 10,
    borderWidth: 3,
    borderRadius: 14,
    backgroundColor: '#FFF9EA',
    transform: [{ rotate: '-1.5deg' }],
  },
  artImage: { width: '100%' },
  coverHint: { fontFamily: fonts.hand, fontSize: 18, marginTop: 18 },
  body: { fontSize: 19, lineHeight: 27, marginTop: 22 },
  bodyCompact: { fontSize: 16, lineHeight: 23, marginTop: 14 },
  expand: { alignSelf: 'flex-start', marginTop: 24, borderRadius: 999, paddingHorizontal: 22, minHeight: 50, justifyContent: 'center' },
  expandPixel: { borderRadius: 8, boxShadow: '0 0 18px rgba(57,255,136,0.55)' },
  expandText: { fontSize: 18 },
  expandTextPixel: { fontSize: 12 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  swipeHint: { fontFamily: fonts.hand, textAlign: 'center', fontSize: 16, paddingTop: 6 },
  quirk: { marginTop: 14, borderWidth: 2, borderStyle: 'dashed', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  quirkLabel: { fontSize: 12, letterSpacing: 1 },
  quirkText: { fontSize: 15, lineHeight: 21 },
});
