import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { codeTokens, showTabs } from '../engine/highlight';
import { parseTable } from '../engine/table';
import { typedLines } from '../engine/typed';
import { cream, fonts, ink, type Skin } from '../theme';
import { usePackLook } from './PackContext';
import { ResultTable } from './ResultTable';

interface Props {
  code: string;
  skin: Skin;
  language?: string;
  /** The pack's prompt ("$ "), drawn before each line. */
  prompt?: string;
  /** Typed-in text for code that calls input(). */
  stdin?: string;
  /** Lines (1-based) that are new in this part of a series: marked with a +, the rest dimmed a little. */
  added?: number[];
  compact?: boolean;
}

export function CodeBlock({ code, skin, language, prompt, stdin, added, compact }: Props) {
  const lines = code.split('\n');
  const c = skin.code;
  const fresh = new Set(added ?? []);
  return (
    <View style={c.paper ? styles.paperWrap : null}>
      {c.paper ? <View style={styles.tape} /> : null}
      <View
        style={[
          styles.box,
          { backgroundColor: c.bg },
          c.border ? { borderWidth: 2, borderColor: c.border, borderRadius: 4, boxShadow: `0 0 16px ${c.border}55` } : null,
          c.paper ? styles.paper : null,
          compact && styles.boxCompact,
        ]}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View>
            {lines.map((line, i) => (
              <Text
                key={i}
                style={[styles.code, { color: c.text }, compact && styles.codeCompact, added && !fresh.has(i + 1) && styles.older]}
              >
                {added ? <Text style={{ color: c.colors.string }}>{fresh.has(i + 1) ? '+ ' : '  '}</Text> : null}
                {codeTokens(line, language, prompt).map((t, j) => (
                  <Text key={j} style={{ color: c.colors[t.kind], fontStyle: t.kind === 'comment' && !t.prompt ? 'italic' : 'normal' }}>
                    {t.text}
                  </Text>
                ))}
                {line === '' ? ' ' : null}
              </Text>
            ))}
          </View>
        </ScrollView>
        {added ? (
          <Text style={[styles.stdin, { color: c.colors.comment }]}>
            <Text style={{ color: c.colors.string }}>+</Text> new in this part
          </Text>
        ) : null}
        {stdin !== undefined ? (
          <Text style={[styles.stdin, { color: c.colors.comment }]}>
            You type:{' '}
            {typedLines(stdin).map((line, i) => (
              <Text key={i}>
                {i > 0 ? ', then ' : null}
                <Text style={{ color: c.colors.number }}>{line}</Text>
              </Text>
            ))}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

interface FilesProps {
  files: Record<string, string>;
  skin: Skin;
  language?: string;
  compact?: boolean;
}

/** True when a card brings its own module: a .py file its code imports. */
export function hasModule(files: Record<string, string> | undefined): boolean {
  return files !== undefined && Object.keys(files).some((name) => name.endsWith('.py'));
}

/** A file's name tag, as on the pinned notes; also names the program you run beside a module. */
export function FileLabel({ name, skin, extra }: { name: string; skin: Skin; extra?: string }) {
  const arcade = skin.name === 'arcade';
  return (
    <Text
      style={[styles.moduleLabel, { color: arcade ? '#4FD8FF' : 'rgba(28,20,16,0.7)' }]}
      accessibilityLabel={`File ${name}`}
    >
      FILE: {name}
      {extra ? <Text style={styles.moduleExtra}>{`  ${extra}`}</Text> : null}
    </Text>
  );
}

/** The text files a card's code works with, pinned above the code like little notes. */
export function FilesBlock({ files, skin, language, compact }: FilesProps) {
  const arcade = skin.name === 'arcade';
  return (
    <View style={[styles.files, compact && styles.filesCompact]}>
      {Object.entries(files).map(([name, text], i) => {
        if (name.endsWith('.py')) {
          // A module is code, so it looks like code: a labelled code block across the card.
          const code = text.endsWith('\n') ? text.slice(0, -1) : text;
          return (
            <View key={name} style={styles.module}>
              <FileLabel name={name} skin={skin} />
              <CodeBlock code={code} skin={skin} language={language} compact />
            </View>
          );
        }
        // A file's last line usually ends in a new line; showing it would only add a blank row.
        const shown = text.endsWith('\n') ? text.slice(0, -1) : text;
        return (
          <View
            key={name}
            style={[
              styles.file,
              arcade
                ? { backgroundColor: '#07070C', borderColor: '#4FD8FF', boxShadow: '0 0 12px rgba(79,216,255,0.35)' }
                : { backgroundColor: '#FFFDF6', borderColor: ink, boxShadow: `3px 3px 0px ${ink}` },
              { transform: [{ rotate: i % 2 ? '1deg' : '-1deg' }] },
            ]}
          >
            <Text
              style={[styles.fileName, { color: arcade ? '#4FD8FF' : 'rgba(28,20,16,0.65)' }]}
              accessibilityLabel={`File ${name}`}
            >
              FILE: {name}
            </Text>
            {text === '' ? (
              <Text style={[styles.fileText, styles.nothing, { color: arcade ? '#C9F4FF' : ink }]}>empty</Text>
            ) : (
              <Text style={[styles.fileText, { color: arcade ? '#C9F4FF' : ink }, compact && styles.fileTextCompact]}>{shown}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

interface OutputProps {
  output?: string;
  error?: string;
  skin: Skin;
  compact?: boolean;
  /** Defaults to the pack's word for it: OUTPUT, or RESULT for result tables. */
  label?: string;
}

/** What a card's code prints or returns (or how it fails), as a sticker under the code. */
export function OutputBlock({ output, error, skin, compact, label }: OutputProps) {
  const { words } = usePackLook();
  const arcade = skin.name === 'arcade';
  const textColor = arcade ? '#C9FFE0' : ink;
  const table = words.table && output ? parseTable(output) : undefined;
  return (
    <View
      style={[
        styles.output,
        arcade
          ? { backgroundColor: '#07070C', borderColor: '#39FF88', boxShadow: '0 0 12px rgba(57,255,136,0.4)' }
          : { backgroundColor: '#FFF4E4', borderColor: ink, boxShadow: `4px 4px 0px ${ink}` },
        compact && styles.outputCompact,
      ]}
    >
      <Text style={[styles.outputLabel, { color: arcade ? '#39FF88' : 'rgba(28,20,16,0.6)' }]}>{label ?? words.output}</Text>
      {table ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled>
          <ResultTable table={table} color={textColor} muted={arcade ? '#6E8A99' : 'rgba(28,20,16,0.45)'} compact={compact} />
        </ScrollView>
      ) : output ? (
        <Text style={[styles.outputText, { color: textColor }]}>{output}</Text>
      ) : null}
      {output === '' && !error ? <Text style={[styles.outputText, styles.nothing, { color: textColor }]}>{words.nothing}</Text> : null}
      {error ? (
        <Text style={[styles.outputText, { color: arcade ? '#FF3EA5' : '#B0281F' }]}>
          {words.errorShort}: {error}
        </Text>
      ) : null}
    </View>
  );
}

interface PictureProps {
  picture: string;
  skin: Skin;
  compact?: boolean;
}

/** A picture in words: a small drawing in text, on a sheet of graph paper. Never run, so no prompt or colours. */
export function PictureBlock({ picture, skin, compact }: PictureProps) {
  const arcade = skin.name === 'arcade';
  const look = arcade
    ? { bg: '#07070C', edge: '#39FF88', text: '#C9FFE0', label: '#39FF88', shadow: '0 0 12px rgba(57,255,136,0.35)' }
    : { bg: '#FFF9EE', edge: ink, text: ink, label: 'rgba(28,20,16,0.6)', shadow: `4px 4px 0px ${ink}` };
  const lines = picture.replace(/\n+$/, '').split('\n');
  const [width, setWidth] = useState(0);
  // A drawing only reads if it's whole: shrink the font until the longest line fits.
  const fit = pictureFont(Math.max(...lines.map((l) => l.length)), width, compact ? styles.codeCompact : styles.code);
  return (
    <View
      style={[styles.picture, { backgroundColor: look.bg, borderColor: look.edge, boxShadow: look.shadow }, compact && styles.pictureCompact]}
      accessibilityLabel={`Picture: ${picture}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <Text style={[styles.outputLabel, { color: look.label }]}>PICTURE</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled>
        <View>
          {lines.map((line, i) => (
            <Text key={i} style={[styles.code, compact && styles.codeCompact, fit, { color: look.text }]}>
              {line === '' ? ' ' : line}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const PICTURE_BORDER = 2;
const PICTURE_PAD = 14;

/** JetBrains Mono's letters are 0.6 of the font size wide. */
const MONO_ADVANCE = 0.6;
const PICTURE_MIN_FONT = 12;

/**
 * The font size (and line height) that fits `chars` letters into a picture box `boxWidth` wide,
 * no larger than the code font and no smaller than PICTURE_MIN_FONT. Undefined while the box is unmeasured
 * or when the code font already fits.
 */
export function pictureFont(chars: number, boxWidth: number, base: { fontSize: number; lineHeight: number }) {
  const inner = boxWidth - 2 * (PICTURE_BORDER + PICTURE_PAD);
  if (boxWidth <= 0 || chars <= 0 || chars * base.fontSize * MONO_ADVANCE <= inner) return undefined;
  const fontSize = Math.max(PICTURE_MIN_FONT, Math.floor((inner / (chars * MONO_ADVANCE)) * 10) / 10);
  return { fontSize, lineHeight: Math.round((fontSize * base.lineHeight) / base.fontSize) };
}

interface TracebackProps {
  traceback: string;
  skin: Skin;
  compact?: boolean;
}

/** The lines the language prints when the code crashes, as a little terminal: the last line (the error) stands out. */
export function TracebackBlock({ traceback, skin, compact }: TracebackProps) {
  const { words } = usePackLook();
  const look =
    skin.name === 'arcade'
      ? { bg: '#07070C', edge: '#FF3EA5', text: '#C9FFE0', dim: 'rgba(201,255,224,0.55)', error: '#FF3EA5', label: '> ERROR LOG' }
      : skin.name === 'zine'
        ? { bg: '#FFF9EA', edge: '#C8372D', text: '#1F1A16', dim: 'rgba(31,26,22,0.55)', error: '#C8372D', label: 'The error' }
        : { bg: ink, edge: '#FF6B57', text: cream, dim: 'rgba(246,235,214,0.55)', error: '#FF9C85', label: words.says.toUpperCase() };
  const lines = traceback.replace(/\n+$/, '').split('\n');
  return (
    <View
      style={[
        styles.traceback,
        { backgroundColor: look.bg, borderLeftColor: look.edge },
        skin.name === 'arcade' ? { boxShadow: '0 0 12px rgba(255,62,165,0.35)' } : null,
        skin.name === 'zine' ? { borderWidth: 1, borderColor: 'rgba(31,26,22,0.35)', borderLeftWidth: 5 } : null,
        compact && styles.tracebackCompact,
      ]}
      accessibilityLabel={`${words.says}: ${traceback}`}
    >
      <Text
        style={[
          styles.tracebackLabel,
          { color: look.edge },
          skin.name === 'zine' ? { fontFamily: fonts.hand, fontSize: 15, letterSpacing: 0 } : null,
        ]}
      >
        {look.label}
      </Text>
      {lines.map((line, i) => {
        const last = i === lines.length - 1;
        // "Traceback (most recent call last):" and the File lines are signposts; the code lines and the error are the story.
        const signpost = line.startsWith('Traceback') || line.startsWith('  File ');
        return (
          <Text
            key={i}
            style={[
              styles.tracebackText,
              compact && styles.tracebackTextCompact,
              { color: last ? look.error : signpost ? look.dim : look.text },
              last && styles.tracebackLast,
            ]}
          >
            {line === '' ? ' ' : showTabs(line)}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  paperWrap: { paddingTop: 10 },
  tape: {
    position: 'absolute',
    top: 0,
    left: '38%',
    width: 84,
    height: 22,
    backgroundColor: 'rgba(226,161,43,0.55)',
    transform: [{ rotate: '-4deg' }],
    zIndex: 2,
  },
  box: { borderRadius: 16, paddingVertical: 14 },
  paper: { borderRadius: 4, transform: [{ rotate: '-0.8deg' }], boxShadow: '0 8px 16px rgba(60,40,10,0.16)' },
  boxCompact: { paddingVertical: 10 },
  scroll: { paddingHorizontal: 16 },
  code: { fontFamily: fonts.mono, fontSize: 17, lineHeight: 27 },
  older: { opacity: 0.6 },
  codeCompact: { fontSize: 15, lineHeight: 23 },
  stdin: { fontFamily: fonts.mono, fontSize: 14, marginTop: 10, paddingHorizontal: 16 },
  output: {
    alignSelf: 'flex-start',
    minWidth: 120,
    marginTop: 14,
    borderWidth: 3,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    transform: [{ rotate: '-1.5deg' }],
  },
  outputCompact: { marginTop: 10, paddingVertical: 6 },
  picture: { borderWidth: PICTURE_BORDER, borderStyle: 'dashed', borderRadius: 12, paddingHorizontal: PICTURE_PAD, paddingVertical: 10, marginBottom: 14 },
  pictureCompact: { paddingVertical: 6, marginBottom: 10 },
  outputLabel: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 2 },
  outputText: { fontFamily: fonts.monoBold, fontSize: 18, lineHeight: 26 },
  files: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  filesCompact: { marginBottom: 10, gap: 8 },
  file: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6, maxWidth: '100%' },
  fileName: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 2 },
  fileText: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 22 },
  fileTextCompact: { fontSize: 13, lineHeight: 19 },
  nothing: { fontFamily: fonts.hand, opacity: 0.75 },
  module: { width: '100%' },
  moduleLabel: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 6 },
  moduleExtra: { fontFamily: fonts.hand, fontSize: 13, letterSpacing: 0 },
  traceback: { marginTop: 14, borderRadius: 10, borderLeftWidth: 5, paddingHorizontal: 12, paddingVertical: 10 },
  tracebackCompact: { marginTop: 10, paddingVertical: 8 },
  tracebackLabel: { fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.2, marginBottom: 4 },
  tracebackText: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 19 },
  tracebackTextCompact: { fontSize: 12, lineHeight: 17 },
  tracebackLast: { fontFamily: fonts.monoBold, marginTop: 2 },
});
