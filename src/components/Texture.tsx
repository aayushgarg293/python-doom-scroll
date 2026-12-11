import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import type { Texture as TextureKind } from '../theme';

/**
 * Print grain, paper fibres or CRT scanlines laid over a card's colour.
 * Pattern ids are per kind: on the web every card shares one page, and two
 * different patterns with the same id would swap textures.
 */
function TextureInner({ kind }: { kind: TextureKind }) {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        {kind === 'crt' ? (
          <Pattern id={`${kind}-1`} width="3" height="3" patternUnits="userSpaceOnUse">
            <Rect width="3" height="1" fill="rgba(255,255,255,0.045)" />
          </Pattern>
        ) : (
          <>
            <Pattern id={`${kind}-1`} width={kind === 'paper' ? 7 : 6} height={kind === 'paper' ? 7 : 6} patternUnits="userSpaceOnUse">
              <Circle cx="1" cy="1" r="0.75" fill={kind === 'paper' ? 'rgba(90,60,20,0.11)' : 'rgba(0,0,0,0.08)'} />
            </Pattern>
            <Pattern id={`${kind}-2`} width={kind === 'paper' ? 13 : 11} height={kind === 'paper' ? 13 : 11} patternUnits="userSpaceOnUse">
              <Circle cx="5" cy="7" r="0.75" fill={kind === 'paper' ? 'rgba(90,60,20,0.07)' : 'rgba(255,255,255,0.07)'} />
            </Pattern>
          </>
        )}
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${kind}-1)`} />
      {kind !== 'crt' ? <Rect width="100%" height="100%" fill={`url(#${kind}-2)`} /> : null}
    </Svg>
  );
}

export const Texture = memo(TextureInner);
