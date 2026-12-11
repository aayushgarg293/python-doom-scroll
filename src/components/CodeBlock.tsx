import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { tokenizeLine } from '../engine/highlight';
import { codeColors, colors, fonts } from '../theme';

interface Props {
  code: string;
  language?: string;
  /** Typed-in text for code that calls input(). */
  stdin?: string;
  compact?: boolean;
}

export function CodeBlock({ code, language, stdin, compact }: Props) {
  const lines = code.split('\n');
  return (
    <View style={[styles.box, compact && styles.boxCompact]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View>
          {lines.map((line, i) => (
            <View key={i} style={styles.row}>
              <Text style={[styles.lineNo, compact && styles.codeCompact]}>{i + 1}</Text>
              <Text style={[styles.code, compact && styles.codeCompact]}>
                {tokenizeLine(line, language).map((t, j) => (
                  <Text key={j} style={{ color: codeColors[t.kind], fontStyle: t.kind === 'comment' ? 'italic' : 'normal' }}>
                    {t.text}
                  </Text>
                ))}
                {line === '' ? ' ' : null}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      {stdin !== undefined ? (
        <Text style={styles.stdin}>
          You type: <Text style={styles.stdinValue}>{stdin}</Text>
        </Text>
      ) : null}
    </View>
  );
}

/** The "Output" panel under a syntax card's code. */
export function OutputBlock({ output, error, compact }: { output?: string; error?: string; compact?: boolean }) {
  return (
    <View style={[styles.output, compact && styles.outputCompact]}>
      <Text style={styles.outputLabel}>OUTPUT</Text>
      {output ? <Text style={styles.outputText}>{output}</Text> : null}
      {error ? <Text style={[styles.outputText, { color: colors.wrong }]}>💥 {error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.codeBackground,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
  },
  boxCompact: { paddingVertical: 10 },
  scroll: { paddingHorizontal: 14 },
  row: { flexDirection: 'row' },
  lineNo: {
    fontFamily: fonts.mono,
    fontSize: 17,
    lineHeight: 27,
    color: '#484F58',
    width: 22,
  },
  code: { fontFamily: fonts.mono, fontSize: 17, lineHeight: 27, color: colors.text },
  codeCompact: { fontSize: 15, lineHeight: 23 },
  stdin: { fontFamily: fonts.mono, color: colors.textMuted, fontSize: 14, marginTop: 10, paddingHorizontal: 14 },
  stdinValue: { color: colors.accent },
  output: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.correct,
  },
  outputCompact: { marginTop: 8, paddingVertical: 9 },
  outputLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginBottom: 4 },
  outputText: { fontFamily: fonts.mono, fontSize: 16, lineHeight: 24, color: colors.text },
});
