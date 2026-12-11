/**
 * The card format shared by every content pack. The engine never assumes a
 * subject: Python is just the first pack. scripts/verify_cards.py checks every
 * card against these rules before it ships.
 */

export type CardType = 'fact' | 'syntax' | 'predict' | 'quiz';

export type CardTag = 'try-it';

export interface Card {
  /** Stable id; progress is saved against it, so never change or reuse one. */
  id: string;
  type: CardType;
  topic: string;
  level: number;
  /** The one curious line shown first. */
  hook: string;
  /** The deeper explanation, shown on demand. Light markdown: `code`, **bold**, *italic*. */
  body?: string;
  /** A short code example. */
  code?: string;
  /** What the code prints (syntax cards). Verified by running it. */
  output?: string;
  /** Choices for predict and quiz cards. */
  options?: string[];
  /** The correct option, written out exactly as it appears in `options`. */
  answer?: string;
  /** One line on *why* the answer is right. */
  explanation?: string;
  /** The error the code is meant to crash with, e.g. "NameError". */
  error?: string;
  /** Pretend typing for code that asks the user for input. */
  stdin?: string;
  tags?: CardTag[];
}

export interface Topic {
  id: string;
  title: string;
  order?: number;
}

export interface PackManifest {
  id: string;
  name: string;
  /** How cards' code is run when checking the pack, e.g. "python". */
  runner?: string;
  idPrefix?: string;
  /** The learning path, in order. */
  topics: Topic[];
  /** Topics sprinkled into the path instead of walked in order (history, fun facts). */
  sprinkleTopics?: Topic[];
  /** One sprinkle card after every this many path cards. */
  sprinkleEvery?: number;
  cardFiles: string[];
}

export interface Pack {
  manifest: PackManifest;
  cards: Card[];
}
