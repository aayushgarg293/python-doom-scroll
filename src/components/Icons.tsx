import Svg, { Path, Rect } from 'react-native-svg';

export function FlameIcon({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size * 1.22} viewBox="0 0 18 22">
      <Path d="M9 2c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-5 0 2 1 3 2 3 0-4-1-6 1-9z" fill={color} />
    </Svg>
  );
}

export function SoundIcon({ color, on, size = 20 }: { color: string; on: boolean; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 9h4l5-4v14l-5-4H4z" fill={color} />
      {on ? <Path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <Path d="M17 9l5 6M22 9l-5 6" />}
    </Svg>
  );
}

/** Four tiles: back to the pack picker. */
export function PacksIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2}>
      <Rect x={3} y={3} width={7.5} height={7.5} rx={2} fill={color} />
      <Rect x={13.5} y={3} width={7.5} height={7.5} rx={2} />
      <Rect x={3} y={13.5} width={7.5} height={7.5} rx={2} />
      <Rect x={13.5} y={13.5} width={7.5} height={7.5} rx={2} />
    </Svg>
  );
}
