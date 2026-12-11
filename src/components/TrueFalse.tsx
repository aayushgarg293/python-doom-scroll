import { useCallback, useMemo, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Card } from '../engine/types';
import { cream, fonts, ink, type Skin } from '../theme';

interface Props {
  card: Card;
  skin: Skin;
  chosen?: string;
  /** Font size for the statement. */
  size: number;
  compact?: boolean;
  onAnswer: (option: 'True' | 'False') => void;
}

/** How far the chit must be dragged to count as an answer. */
const THRESHOLD = 90;
/** Where an answered chit rests: nudged and tilted towards its side, still readable. */
const REST = 12;

/**
 * The statement sits on a paper chit. Drag it left for False or right for
 * True, or use the two buttons. A sideways drag never fights the feed's
 * up-and-down swipe: the chit only takes moves that are clearly sideways.
 */
export function TrueFalse({ card, skin, chosen, size, compact, onAnswer }: Props) {
  const answered = chosen !== undefined;
  const [x] = useState(() => new Animated.Value(chosen === 'False' ? -REST : chosen === 'True' ? REST : 0));

  const choose = useCallback(
    (option: 'True' | 'False') => {
      Animated.spring(x, { toValue: option === 'False' ? -REST : REST, friction: 6, useNativeDriver: false }).start();
      onAnswer(option);
    },
    [x, onAnswer],
  );

  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => !answered && Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, g) => x.setValue(g.dx),
        onPanResponderRelease: (_, g) => {
          if (g.dx <= -THRESHOLD) choose('False');
          else if (g.dx >= THRESHOLD) choose('True');
          else Animated.spring(x, { toValue: 0, friction: 6, useNativeDriver: false }).start();
        },
        onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(),
      }),
    [answered, x, choose],
  );

  const arcade = skin.name === 'arcade';
  const chitBg = arcade ? '#07070C' : skin.name === 'zine' ? '#FFF9EA' : cream;
  const chitText = arcade ? '#F0F0FA' : ink;
  const falseBg = arcade ? '#07070C' : '#D63A2F';
  const trueBg = arcade ? '#07070C' : ink;

  return (
    <View>
      <Animated.View
        {...responder.panHandlers}
        style={[
          styles.chit,
          compact && styles.chitCompact,
          { backgroundColor: chitBg },
          arcade ? styles.chitArcade : { boxShadow: `6px 6px 0px rgba(0,0,0,0.28)` },
          {
            opacity: answered ? 0.85 : 1,
            transform: [
              { translateX: x },
              { rotate: x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-16deg', '-1.5deg', '14deg'] }) },
            ],
          },
        ]}
      >
        <Text selectable={false} style={[styles.statement, { color: chitText, fontSize: size, lineHeight: Math.round(size * 1.12) }]}>
          {card.hook}
        </Text>
        <Animated.Text style={[styles.hint, styles.hintFalse, { opacity: x.interpolate({ inputRange: [-THRESHOLD, -40], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
          FALSE
        </Animated.Text>
        <Animated.Text style={[styles.hint, styles.hintTrue, { opacity: x.interpolate({ inputRange: [40, THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
          TRUE
        </Animated.Text>
      </Animated.View>

      {!answered ? (
        <View style={[styles.buttons, compact && styles.buttonsCompact]}>
          <Pressable
            onPress={() => choose('False')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, { backgroundColor: falseBg }, arcade && styles.arcadeFalse, pressed && styles.pressed]}
          >
            <Text style={[styles.buttonText, arcade ? styles.pixelText : null, { color: arcade ? '#FF3EA5' : '#FFF4E4' }]}>← False</Text>
          </Pressable>
          <Pressable
            onPress={() => choose('True')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, { backgroundColor: trueBg }, arcade && styles.arcadeTrue, pressed && styles.pressed]}
          >
            <Text style={[styles.buttonText, arcade ? styles.pixelText : null, { color: arcade ? '#39FF88' : skin.name === 'home' ? cream : '#FFF4E4' }]}>
              True →
            </Text>
          </Pressable>
        </View>
      ) : null}
      {!answered ? <Text style={[styles.swipe, { color: skin.inkSoft }]}>or drag the card left or right</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chit: { borderRadius: 22, paddingHorizontal: 22, paddingVertical: 26, marginTop: 6 },
  chitCompact: { paddingVertical: 18 },
  chitArcade: { borderWidth: 3, borderColor: '#34E6FF', borderRadius: 6, boxShadow: '0 0 20px rgba(52,230,255,0.3)' },
  statement: { fontFamily: fonts.display, userSelect: 'none' },
  hint: { position: 'absolute', top: 10, fontFamily: fonts.display, fontSize: 14, letterSpacing: 1.5, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  // Each badge sits on the edge that stays on screen while the chit moves away.
  hintFalse: { right: 12, color: '#FFF4E4', backgroundColor: '#D63A2F' },
  hintTrue: { left: 12, color: '#1C1410', backgroundColor: '#34D399' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 24 },
  buttonsCompact: { marginTop: 16 },
  button: { flex: 1, minHeight: 58, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  arcadeFalse: { borderRadius: 6, borderWidth: 3, borderColor: '#FF3EA5' },
  arcadeTrue: { borderRadius: 6, borderWidth: 3, borderColor: '#39FF88' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  buttonText: { fontFamily: fonts.display, fontSize: 20 },
  pixelText: { fontFamily: fonts.pixel, fontSize: 12 },
  swipe: { fontFamily: fonts.hand, fontSize: 16, textAlign: 'center', marginTop: 10 },
});
