import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { colors, fonts } from '../theme';

// `code`, **bold** and *italic*: the only markdown cards use.
const PATTERN = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;

export function RichText({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const parts = children.split(PATTERN).filter(Boolean);
  return (
    <Text style={style}>
      {parts.map((part, i) => {
        if (part.startsWith('`')) return <Text key={i} style={styles.code}>{part.slice(1, -1)}</Text>;
        if (part.startsWith('**')) return <Text key={i} style={styles.bold}>{part.slice(2, -2)}</Text>;
        if (part.startsWith('*')) return <Text key={i} style={styles.italic}>{part.slice(1, -1)}</Text>;
        return part;
      })}
    </Text>
  );
}

const styles = StyleSheet.create({
  code: { fontFamily: fonts.mono, color: colors.accent, fontSize: 15 },
  bold: { fontWeight: '700', color: colors.text },
  italic: { fontStyle: 'italic' },
});
