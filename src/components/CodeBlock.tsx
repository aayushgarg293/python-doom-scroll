import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { crashLineRoles } from '../engine/crash';
import { languageOfFile, showTabs, tokenizeLine } from '../engine/highlight';
import { actionsText } from '../engine/page';
import { parseTable } from '../engine/table';
import { typedLines } from '../engine/typed';
import type { PageAction } from '../engine/types';
import { cream, fonts, ink, type Skin } from '../theme';
import { usePackLook } from './PackContext';
import { ResultTable } from './ResultTable';

interface Props {
  code: string;
  skin: Skin;
  language?: string;
  /** Typed-in text for code that calls input(). */
  stdin?: string;
  /** A browser card's clicks and typing on its page. */
  actions?: PageAction[];
  /** Lines (1-based) that are new in this part of a series: marked with a +, the rest dimmed a little. */
  added?: number[];
  compact?: boolean;
}

export function CodeBlock({ code, skin, language, stdin, actions, added, compact }: Props) {
  const lines = code.split('\n');
  const { width } = useWindowDimensions();
  const fit = fitCodeSize(lines, width, compact, added !== undefined);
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
                style={[styles.code, { color: c.text }, compact && styles.codeCompact, fit, added && !fresh.has(i + 1) && styles.older]}
              >
                {added ? <Text style={{ color: c.colors.string }}>{fresh.has(i + 1) ? '+ ' : '  '}</Text> : null}
                {tokenizeLine(line, language).map((t, j) => (
                  <Text key={j} style={{ color: c.colors[t.kind], fontStyle: t.kind === 'comment' ? 'italic' : 'normal' }}>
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
        {actions?.length ? (
          <Text style={[styles.stdin, { color: c.colors.comment }]} accessibilityLabel={`Then you ${actionsText(actions)}`}>
            Then you <Text style={{ color: c.colors.number }}>{actionsText(actions)}</Text>
          </Text>
        ) : null}
      </View>
    </View>
  );
}

// Each character of the code font is this wide, as a share of its size (JetBrains Mono: 600 of 1000).
const CODE_CHAR_EM = 0.6;
// What the code can't use: the card's side padding, the box's left padding, and a little air on the right.
const CODE_SIDE_ROOM = 24 * 2 + 16 + 8;
// The smallest the code gets to fit a line; past this it scrolls sideways.
const CODE_MIN_SIZE = 14;

/**
 * A smaller font for code whose longest line wouldn't fit the screen at the usual size, so a line of up
 * to 34 characters (the cards' limit) shows whole on a 360px phone instead of losing its end. Never
 * below 14: anything longer still scrolls sideways, as before.
 */
export function fitCodeSize(lines: string[], screenWidth: number, compact?: boolean, marked?: boolean) {
  const base = compact ? 15 : 17;
  const longest = Math.max(...lines.map((line) => showTabs(line).length)) + (marked ? 2 : 0);
  const fits = (screenWidth - CODE_SIDE_ROOM) / (longest * CODE_CHAR_EM);
  if (fits >= base) return null;
  const fontSize = Math.max(CODE_MIN_SIZE, Math.floor(fits * 2) / 2);
  return { fontSize, lineHeight: Math.round(fontSize * (compact ? 23 / 15 : 27 / 17)) };
}

interface FilesProps {
  files: Record<string, string>;
  skin: Skin;
  language?: string;
  compact?: boolean;
}

/** True when a card brings code files of its own (a module its code imports, a page it runs on), so its code needs a name too. */
export function hasModule(files: Record<string, string> | undefined): boolean {
  return files !== undefined && Object.keys(files).some((name) => languageOfFile(name) !== undefined);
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
        const fileLanguage = languageOfFile(name);
        if (fileLanguage) {
          // A module or a page is code, so it looks like code: a labelled code block across the card.
          const code = text.endsWith('\n') ? text.slice(0, -1) : text;
          return (
            <View key={name} style={styles.module}>
              <FileLabel name={name} skin={skin} />
              <CodeBlock code={code} skin={skin} language={fileLanguage} compact />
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

/** A browser card's page once its script, and the reader's clicks and typing, have run: as DevTools shows it. */
export function PageBlock({ page, skin, compact }: { page: string; skin: Skin; compact?: boolean }) {
  return (
    <View style={[styles.module, styles.page, compact && styles.pageCompact]} accessibilityLabel={`The page now: ${page}`}>
      <Text style={[styles.moduleLabel, { color: skin.ink }]}>
        THE PAGE NOW
        <Text style={styles.moduleExtra}>{'  after it all ran'}</Text>
      </Text>
      <CodeBlock code={page} skin={skin} language="html" compact />
    </View>
  );
}

interface ReportProps {
  report: string;
  skin: Skin;
  compact?: boolean;
}

/** What pytest says about a card's tests, as a terminal line: green when everything passed, red when not. */
export function PytestBlock({ report, skin, compact }: ReportProps) {
  const summary = lastLine(report);
  return <ToolReport command="$ pytest" report={report} ok={!/failed|error/.test(summary)} skin={skin} compact={compact} />;
}

/** What mypy, the type checker, says about the card's code: its errors in red, then a green or red summary. */
export function MypyBlock({ report, skin, compact }: ReportProps) {
  const summary = lastLine(report);
  return <ToolReport command="$ mypy main.py" report={report} ok={summary.startsWith('Success')} skin={skin} compact={compact} />;
}

function lastLine(report: string): string {
  const lines = report.replace(/\n+$/, '').split('\n');
  return lines[lines.length - 1] ?? '';
}

interface ToolReportProps extends ReportProps {
  command: string;
  ok: boolean;
}

/** A tool's report as a little terminal: the command, the problem lines in red (notes dimmed), then the summary. */
function ToolReport({ command, report, ok, skin, compact }: ToolReportProps) {
  const lines = report.replace(/\n+$/, '').split('\n');
  const summary = lines[lines.length - 1] ?? '';
  const arcade = skin.name === 'arcade';
  const zine = skin.name === 'zine';
  const good = arcade ? '#39FF88' : zine ? '#2E7D4F' : '#5BE49B';
  const bad = arcade ? '#FF3EA5' : zine ? '#C8372D' : '#FF9C85';
  const bg = arcade ? '#07070C' : zine ? '#FFF9EA' : ink;
  const text = arcade ? '#C9FFE0' : zine ? '#1F1A16' : cream;
  const textStyle = [styles.tracebackText, compact && styles.tracebackTextCompact];
  return (
    <View
      style={[
        styles.traceback,
        { backgroundColor: bg, borderLeftColor: ok ? good : bad },
        zine ? { borderWidth: 1, borderColor: 'rgba(31,26,22,0.35)', borderLeftWidth: 5 } : null,
        compact && styles.tracebackCompact,
      ]}
      accessibilityLabel={`${command.replace('$ ', '')} says: ${report}`}
    >
      <Text style={[textStyle, { color: text, opacity: 0.6 }]}>{command}</Text>
      {lines.slice(0, -1).map((line, i) => (
        <Text key={i} style={[textStyle, line.includes(': note: ') ? { color: text, opacity: 0.6 } : { color: bad }]}>
          {line}
        </Text>
      ))}
      <Text style={[textStyle, styles.tracebackLast, { color: ok ? good : bad }]}>{summary}</Text>
    </View>
  );
}

interface TracebackProps {
  traceback: string;
  skin: Skin;
  compact?: boolean;
  /** Who printed it, when not the pack's usual runner: "The console says" on a browser card. */
  says?: string;
}

/** The lines the language prints when the code crashes, as a little terminal: the error line stands out. */
export function TracebackBlock({ traceback, skin, compact, says: saysHere }: TracebackProps) {
  const { words: packWords } = usePackLook();
  const words = { ...packWords, says: saysHere ?? packWords.says };
  const look =
    skin.name === 'arcade'
      ? { bg: '#07070C', edge: '#FF3EA5', text: '#C9FFE0', dim: 'rgba(201,255,224,0.55)', error: '#FF3EA5', label: '> ERROR LOG' }
      : skin.name === 'zine'
        ? { bg: '#FFF9EA', edge: '#C8372D', text: '#1F1A16', dim: 'rgba(31,26,22,0.55)', error: '#C8372D', label: 'The error' }
        : { bg: ink, edge: '#FF6B57', text: cream, dim: 'rgba(246,235,214,0.55)', error: '#FF9C85', label: words.says.toUpperCase() };
  const lines = traceback.replace(/\n+$/, '').split('\n');
  const roles = crashLineRoles(lines);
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
        // Where it happened (signposts) dims; the code lines and the error are the story.
        const role = roles[i];
        return (
          <Text
            key={i}
            style={[
              styles.tracebackText,
              compact && styles.tracebackTextCompact,
              { color: role === 'error' ? look.error : role === 'signpost' ? look.dim : look.text },
              role === 'error' && styles.tracebackLast,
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
  page: { marginTop: 12 },
  pageCompact: { marginTop: 8 },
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
