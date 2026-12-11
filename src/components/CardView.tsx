import { memo, useRef, useState } from 'react';
import { LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import type { CardProgress } from '../engine/progress';
import type { Card, CardType } from '../engine/types';
import { colors } from '../theme';
import { AnswerOptions } from './AnswerOptions';
import { CodeBlock, OutputBlock } from './CodeBlock';
import { RichText } from './RichText';

const TYPE_LABELS: Record<CardType, string> = {
  fact: 'Did you know?',
  syntax: 'Learn',
  predict: 'What does this print?',
  quiz: 'Quick quiz',
  truefalse: 'True or false?',
};

/** Below this page height, cards use smaller type so the longest ones still fit. */
const COMPACT_BELOW = 760;

interface Props {
  card: Card;
  language?: string;
  progress?: CardProgress;
  height: number;
  padTop: number;
  padBottom: number;
  showSwipeHint: boolean;
  onAnswer: (card: Card, option: string) => void;
}

function CardViewInner({ card, language, progress, height, padTop, padBottom, showSwipeHint, onAnswer }: Props) {
  const [expanded, setExpanded] = useState(false);
  // Safety net for very small screens: if a card is still too tall, it scrolls on its own.
  const [boxHeight, setBoxHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const overflow = boxHeight > 0 && contentHeight > boxHeight + 1;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const compact = height < COMPACT_BELOW;
  const isFact = card.type === 'fact';
  const isTryIt = card.tags?.includes('try-it') ?? false;

  const expand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(true);
  };

  return (
    <View style={[styles.page, { height, paddingTop: padTop, paddingBottom: padBottom }]}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroller}
        contentContainerStyle={[styles.content, isFact && styles.centered]}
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
        <Text style={[styles.typeLabel, isFact && { color: colors.blue }]}>{isTryIt ? 'Try it yourself' : TYPE_LABELS[card.type]}</Text>

        <Text style={[styles.hook, compact && styles.hookCompact, isFact && styles.factHook]}>{card.hook}</Text>

        {card.code ? (
          <View style={[styles.block, compact && styles.blockCompact]}>
            <CodeBlock code={card.code} language={language} stdin={card.stdin} compact={compact} />
            {card.type === 'syntax' ? <OutputBlock output={card.output} error={card.error} compact={compact} /> : null}
          </View>
        ) : null}

        {card.type === 'predict' || card.type === 'quiz' ? (
          <View style={[styles.block, compact && styles.blockCompact]}>
            <AnswerOptions card={card} chosen={progress?.chosen} onAnswer={(o) => onAnswer(card, o)} compact={compact} />
          </View>
        ) : null}

        {(card.type === 'fact' || card.type === 'syntax') && card.body ? (
          expanded ? (
            <RichText style={[styles.body, compact && styles.bodyCompact]}>{card.body}</RichText>
          ) : (
            <Pressable onPress={expand} style={styles.expand} hitSlop={8} accessibilityRole="button">
              <Text style={styles.expandText}>{isFact ? 'Tell me more' : 'Explain it'} ↓</Text>
            </Pressable>
          )
        ) : null}
      </ScrollView>

      {showSwipeHint ? <Text style={styles.swipeHint}>Swipe up for the next card ↑</Text> : null}
    </View>
  );
}

export const CardView = memo(CardViewInner);

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, backgroundColor: colors.background },
  scroller: { flex: 1 },
  content: { flexGrow: 1, paddingTop: 12, paddingBottom: 12 },
  centered: { justifyContent: 'center', paddingTop: 0, paddingBottom: 40 },
  typeLabel: {
    marginBottom: 12,
    color: colors.accent,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  hook: { color: colors.text, fontSize: 26, lineHeight: 34, fontWeight: '800' },
  hookCompact: { fontSize: 22, lineHeight: 29 },
  factHook: { fontSize: 32, lineHeight: 41 },
  block: { marginTop: 20 },
  blockCompact: { marginTop: 14 },
  body: { color: colors.text, fontSize: 18, lineHeight: 28, marginTop: 20 },
  bodyCompact: { fontSize: 16, lineHeight: 24, marginTop: 14 },
  expand: {
    alignSelf: 'flex-start',
    marginTop: 20,
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  expandText: { color: colors.accent, fontSize: 16, fontWeight: '700' },
  swipeHint: { color: colors.textMuted, textAlign: 'center', fontSize: 14, paddingTop: 8 },
});
