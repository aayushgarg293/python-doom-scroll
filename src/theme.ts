import type { TokenKind } from './engine/highlight';
import type { CardType, LabelKey, Mood } from './engine/types';
import palette from './palette.json';
import type { SoundName } from './sound';

export type PaletteKey = keyof typeof palette;

/** Hex for a palette name; unknown names fall back to haldi. */
export function paletteHex(key: string): string {
  return (palette as Record<string, { hex: string }>)[key]?.hex ?? palette.haldi.hex;
}

export const ink = '#1C1410';
export const cream = '#F6EBD6';

/** Default card colours for a topic that names none. */
export const FALLBACK_COLORS: PaletteKey[] = ['haldi', 'gulabi', 'peacock', 'neel'];

/**
 * Custom fonts. Never combine these with fontWeight: Android then ignores the
 * custom font. Each weight is its own family instead.
 */
export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  text: 'BricolageGrotesque_500Medium',
  hand: 'Kalam_700Bold',
  serif: 'RozhaOne_400Regular',
  pixel: 'PressStart2P_400Regular',
  mono: 'JetBrainsMonoNL_Regular',
  monoBold: 'JetBrainsMonoNL_Bold',
};

export type Texture = 'grain' | 'paper' | 'crt';

export interface Swatch {
  bg: string;
  text: string;
}

/** Everything that changes between the home look and a mood: colours, fonts, words, sounds. */
export interface Skin {
  name: 'home' | Mood;
  background: string;
  texture: Texture;
  /** Main text colour, and a softer one for small print. */
  ink: string;
  inkSoft: string;
  /** The small type label above the hook. */
  chip: Swatch & { font: string; outlined?: boolean };
  hookFont: string;
  hookScale: number;
  hookGlow?: string;
  textFont: string;
  code: Swatch & { border?: string; paper?: boolean; colors: Record<TokenKind, string> };
  /** Answer stickers: waiting, right, wrong, and the ones not picked. */
  sticker: Swatch & { border: string; shadow: string };
  right: Swatch;
  wrong: Swatch;
  /** "Explain it" and other buttons. */
  button: Swatch & { font: string };
  /** The verdict stamp after an answer. */
  stampRight: Swatch;
  stampWrong: Swatch;
  /** Handwritten notes in the margin. */
  note: Swatch;
  /** Doodle strokes, and the accent used for circles and underlines. */
  doodle: string;
  accent: string;
  labels: Record<CardType | 'try-it', string>;
  moreLabel: string;
  explainLabel: string;
  verdicts: { right: string[]; wrong: string[] };
  sounds: { tap: SoundName; right: SoundName; wrong: SoundName; open: SoundName };
  statusBar: 'light' | 'dark';
}

const homeCode: Record<TokenKind, string> = {
  keyword: '#FF8A6B',
  builtin: '#FF9CC8',
  string: '#9EE6C9',
  number: '#F2B630',
  comment: '#9A8A72',
  plain: cream,
};

const HOME_LABELS: Skin['labels'] = {
  fact: 'DID YOU KNOW?',
  syntax: 'LEARN',
  predict: 'WHAT DOES THIS PRINT?',
  quiz: 'QUICK QUIZ',
  truefalse: 'TRUE OR FALSE?',
  bug: 'SPOT THE BUG',
  order: 'PUT IT IN ORDER',
  pick: 'WHICH IS BETTER?',
  cover: 'NEW STAGE',
  trace: 'FILL THE TABLE',
  'try-it': 'TRY IT YOURSELF',
};

// Plain and quiet on purpose: the answer is the star, not the stamp.
const HOME_VERDICTS = {
  right: ['Correct'],
  wrong: ['Not quite'],
};

/** The home look: a bold poster in the card's topic colour. */
function homeSkin(colorKey: string): Skin {
  const bg = paletteHex(colorKey);
  const dark = (palette as Record<string, { text: string }>)[colorKey]?.text === 'dark';
  const fg = dark ? ink : cream;
  const rightBg = colorKey === 'haldi' ? palette.mint.hex : palette.haldi.hex;
  return {
    name: 'home',
    background: bg,
    texture: 'grain',
    ink: fg,
    inkSoft: dark ? 'rgba(28,20,16,0.72)' : 'rgba(246,235,214,0.78)',
    chip: { bg: fg, text: dark ? cream : bg, font: fonts.display },
    hookFont: fonts.display,
    hookScale: 1,
    textFont: fonts.text,
    code: { bg: dark ? ink : 'rgba(10,6,4,0.55)', text: cream, colors: homeCode },
    sticker: { bg: '#FFF4E4', text: ink, border: ink, shadow: ink },
    right: { bg: rightBg, text: ink },
    wrong: { bg: ink, text: '#FF9C85' },
    button: { bg: fg, text: dark ? cream : bg, font: fonts.display },
    stampRight: { bg: rightBg, text: ink },
    stampWrong: { bg: ink, text: cream },
    note: colorKey === 'sindoor' ? { bg: ink, text: cream } : { bg: palette.sindoor.hex, text: '#FFF4E4' },
    doodle: fg,
    accent: dark ? '#B0281F' : palette.haldi.hex,
    labels: HOME_LABELS,
    moreLabel: 'Tell me more ↓',
    explainLabel: 'Explain it ↓',
    verdicts: HOME_VERDICTS,
    sounds: { tap: 'pop', right: 'bell', wrong: 'thump', open: 'pop' },
    statusBar: dark ? 'dark' : 'light',
  };
}

const ARCADE: Skin = {
  name: 'arcade',
  background: '#07070C',
  texture: 'crt',
  ink: '#F0F0FA',
  inkSoft: '#A4A4C0',
  chip: { bg: 'transparent', text: '#39FF88', font: fonts.pixel },
  hookFont: fonts.display,
  hookScale: 1,
  hookGlow: 'rgba(255,62,165,0.7)',
  textFont: fonts.text,
  code: {
    bg: '#07070C',
    text: '#C9FFE0',
    border: '#39FF88',
    colors: { keyword: '#FF3EA5', builtin: '#FF3EA5', string: '#34E6FF', number: '#FFD84D', comment: '#6E6E88', plain: '#C9FFE0' },
  },
  sticker: { bg: '#07070C', text: '#34E6FF', border: '#34E6FF', shadow: 'rgba(52,230,255,0.45)' },
  right: { bg: '#39FF88', text: '#07070C' },
  wrong: { bg: '#07070C', text: '#FF3EA5' },
  button: { bg: '#39FF88', text: '#07070C', font: fonts.pixel },
  stampRight: { bg: '#39FF88', text: '#07070C' },
  stampWrong: { bg: '#FF3EA5', text: '#07070C' },
  note: { bg: '#FF3EA5', text: '#07070C' },
  doodle: '#34E6FF',
  accent: '#FF3EA5',
  labels: {
    fact: '> FUN FACT UNLOCKED',
    syntax: '> NEW SKILL',
    predict: '> BOSS QUESTION',
    quiz: '> QUIZ ROUND',
    truefalse: '> TRUE OR FALSE?',
    bug: '> BUG HUNT',
    order: '> SORT THE CODE',
    pick: '> PICK ONE',
    cover: '> NEW WORLD',
    trace: '> TRACE IT',
    'try-it': '> SIDE QUEST',
  },
  moreLabel: 'PRESS START ▶',
  explainLabel: 'PRESS START ▶',
  verdicts: { right: ['LEVEL UP!'], wrong: ['MISSED!'] },
  sounds: { tap: 'blip', right: 'levelup', wrong: 'hit', open: 'coin' },
  statusBar: 'light',
};

const ZINE: Skin = {
  name: 'zine',
  background: '#F3E8D2',
  texture: 'paper',
  ink: '#1F1A16',
  inkSoft: '#5E4E3A',
  chip: { bg: 'transparent', text: '#C8372D', font: fonts.hand, outlined: true },
  hookFont: fonts.serif,
  hookScale: 0.95,
  textFont: fonts.text,
  code: {
    bg: '#FFF9EA',
    text: '#1F1A16',
    paper: true,
    colors: { keyword: '#C8372D', builtin: '#C8372D', string: '#0E7C7B', number: '#2B3F8F', comment: '#8A7A62', plain: '#1F1A16' },
  },
  sticker: { bg: '#FFF9EA', text: '#1F1A16', border: '#1F1A16', shadow: 'rgba(31,26,22,0.85)' },
  right: { bg: '#E2A12B', text: '#1F1A16' },
  wrong: { bg: '#1F1A16', text: '#F3B2A6' },
  button: { bg: '#1F1A16', text: '#F3E8D2', font: fonts.display },
  stampRight: { bg: '#0E7C7B', text: '#FFF9EA' },
  stampWrong: { bg: '#C8372D', text: '#FFF9EA' },
  note: { bg: '#E2A12B', text: '#1F1A16' },
  doodle: '#1F1A16',
  accent: '#C8372D',
  labels: {
    fact: 'Did you know?',
    syntax: 'Learn',
    predict: 'What does this print?',
    quiz: 'Quick quiz',
    truefalse: 'True or false?',
    bug: 'Spot the bug',
    order: 'Put it in order',
    pick: 'Which reads better?',
    cover: 'A new chapter',
    trace: 'Fill the table',
    'try-it': 'Try it yourself',
  },
  moreLabel: 'Tell me more ↓',
  explainLabel: 'Explain it ↓',
  verdicts: HOME_VERDICTS,
  sounds: { tap: 'tabla', right: 'manjira', wrong: 'thump', open: 'tabla' },
  statusBar: 'dark',
};

export function skinFor(mood: Mood | undefined, colorKey: string, labels?: Partial<Record<LabelKey, string>>): Skin {
  if (mood === 'arcade') return ARCADE;
  const skin = mood === 'zine' ? ZINE : homeSkin(colorKey);
  if (!labels) return skin;
  // A pack's own words for a label: in capitals at home, as written on the zine's paper.
  const own = Object.fromEntries(Object.entries(labels).map(([k, v]) => [k, skin.name === 'home' ? v.toUpperCase() : v]));
  return { ...skin, labels: { ...skin.labels, ...own } };
}

/** A stable pick from a list for one card, so a card always shows the same words. */
export function pickFor<T>(id: string, list: T[]): T {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return list[Math.abs(h) % list.length]!;
}

/** The end-of-feed page and anything outside a card. */
export const colors = {
  background: ink,
  text: cream,
  textMuted: 'rgba(246,235,214,0.7)',
  accent: palette.haldi.hex,
  wrong: palette.sindoor.hex,
};
