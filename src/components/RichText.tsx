import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { fonts, type Skin } from '../theme';

// `code`, **bold** and *italic*: the only markdown cards use.
const PATTERN = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;

export function RichText({ children, style, skin }: { children: string; style?: StyleProp<TextStyle>; skin: Skin }) {
  const parts = children.split(PATTERN).filter(Boolean);
  return (
    <Text style={style}>
      {parts.map((part, i) => {
        if (part.startsWith('`')) {
          return (
            <Text key={i} style={[styles.code, skin.name === 'arcade' && { color: '#39FF88' }]}>
              {part.slice(1, -1)}
            </Text>
          );
        }
        // Bold uses the heavy family, since custom fonts ignore fontWeight on Android.
        if (part.startsWith('**')) return <Text key={i} style={{ fontFamily: fonts.display }}>{part.slice(2, -2)}</Text>;
        if (part.startsWith('*')) return <Text key={i} style={styles.italic}>{part.slice(1, -1)}</Text>;
        return part;
      })}
    </Text>
  );
}

const styles = StyleSheet.create({
  code: { fontFamily: fonts.mono, fontSize: 15 },
  italic: { fontStyle: 'italic' },
});
