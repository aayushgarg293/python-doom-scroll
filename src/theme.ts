import type { TokenKind } from './engine/highlight';

export const colors = {
  background: '#0E1116',
  surface: '#161B22',
  surfaceRaised: '#1F2630',
  border: '#2A313C',
  text: '#E6EDF3',
  textMuted: '#8B949E',
  accent: '#FFD43B',
  accentSoft: 'rgba(255, 212, 59, 0.14)',
  blue: '#58A6FF',
  correct: '#3FB950',
  correctSoft: 'rgba(63, 185, 80, 0.16)',
  wrong: '#F85149',
  wrongSoft: 'rgba(248, 81, 73, 0.16)',
  codeBackground: '#0A0D12',
};

export const codeColors: Record<TokenKind, string> = {
  keyword: '#FF7B72',
  builtin: '#D2A8FF',
  string: '#A5D6FF',
  number: '#79C0FF',
  comment: '#8B949E',
  plain: '#E6EDF3',
};

export const fonts = {
  mono: 'JetBrainsMono_400Regular',
  monoBold: 'JetBrainsMono_700Bold',
};
