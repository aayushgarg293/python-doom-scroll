import { useEffect, useState } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import doodles from '../doodles/doodles.json';

type DoodleDef = { d: string; len: number }[];
const LIBRARY = doodles as Record<string, DoodleDef>;
export const DOODLE_NAMES = Object.keys(LIBRARY);

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Props {
  name: string;
  size: number;
  color: string;
  /** Draw the strokes in when this turns true (the card came on screen). */
  play: boolean;
  delay?: number;
  duration?: number;
  strokeWidth?: number;
  /** Stretch to width x height instead of a square. */
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * A hand-drawn doodle from src/doodles/doodles.json that draws itself, stroke
 * by stroke, the first time `play` is true. Every stroke's length was measured
 * once (scripts/measure_doodles.js), so the pen moves at a steady pace.
 */
export function Doodle({ name, size, color, play, delay = 0, duration = 700, strokeWidth = 3, width, height, style }: Props) {
  const strokes = LIBRARY[name];
  const [progress] = useState(() => new Animated.Value(0));
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!play || started || !strokes) return;
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    });
    anim.start(() => setStarted(true));
    return () => anim.stop();
  }, [play, started, strokes, progress, delay, duration]);

  if (!strokes) return null;
  const n = strokes.length;
  return (
    <Svg
      width={width ?? size}
      height={height ?? size}
      viewBox="-4 -4 72 72"
      preserveAspectRatio={width || height ? 'none' : 'xMidYMid meet'}
      style={style}
      pointerEvents="none"
    >
      {strokes.map((s, i) => (
        <AnimatedPath
          key={i}
          d={s.d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[s.len, s.len]}
          strokeDashoffset={progress.interpolate({
            inputRange: [i / n, (i + 1) / n],
            outputRange: [s.len, 0],
            extrapolate: 'clamp',
          })}
        />
      ))}
    </Svg>
  );
}
