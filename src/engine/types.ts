import type { Chart } from './chart';
import type { MemoryPicture } from './memory';

/**
 * The card format shared by every content pack. The engine never assumes a
 * subject: Python is just the first pack. scripts/verify_cards.py checks every
 * card against these rules before it ships.
 */

export type CardType = 'fact' | 'syntax' | 'predict' | 'quiz' | 'truefalse' | 'bug' | 'order' | 'pick' | 'cover' | 'trace';

/**
 * A card's costume. Most cards wear the app's home look; a mood dresses a card
 * differently when its content calls for it (neon for games, a paper zine for
 * history). It changes the look and sounds, never the content.
 */
export type Mood = 'arcade' | 'zine';

export type CardTag = 'try-it';

/** One thing the reader does on a browser card's page: click an element, or type into one. */
export type PageAction = { click: string } | { type: string; into: string };

export interface Card {
  /** Stable id; progress is saved against it, so never change or reuse one. */
  id: string;
  type: CardType;
  topic: string;
  level: number;
  /** The one curious line shown first. On a true/false card, the statement to judge. */
  hook: string;
  /** The deeper explanation, shown on demand. Light markdown: `code`, **bold**, *italic*. */
  body?: string;
  /** A short code example. */
  code?: string;
  /** What the code prints (syntax cards), or what a bug card's broken code wrongly prints. Verified by running it. */
  output?: string;
  /** Choices for predict and quiz cards. True/false cards have none: their choices are always True and False. */
  options?: string[];
  /** The correct option, written out exactly as it appears in `options` ("True" or "False" on a true/false card). */
  answer?: string;
  /** One line on *why* the answer is right. */
  explanation?: string;
  /** The error the code is meant to crash with, e.g. "NameError". */
  error?: string;
  /** What Python prints when the code crashes (needs `error`), exactly as the checker sees it with the code saved as main.py. */
  traceback?: string;
  /** Pick cards: snippet B (`code` is snippet A). Both do the same thing; `answer` ("A" or "B") reads better. */
  alt?: string;
  /** Pick cards: the ruff rule the worse snippet breaks (checked at build time), e.g. "N802". */
  rule?: string;
  /** Pick cards: a judgement call no linter checks (a clearer name, say). */
  judgement?: boolean;
  /** Syntax cards about a refactor: the code before it, shown dimmed above `code`. Both print the same (checked). */
  before?: string;
  /** What pytest reports for the card's test files (FAILED lines, then the summary, e.g. "1 failed, 2 passed"). The tests import `code` as main. */
  pytest?: string;
  /** What mypy, the type checker, reports for `code` saved as main.py: error lines, then the summary ("Success: no issues found in 1 source file"). */
  mypy?: string;
  /** A picture of memory when the code ends (the fix's, on a bug card): names, arrows, boxes. Taken by the checker from a real run. */
  memory?: MemoryPicture;
  /** The chart the code draws (the broken code's, on a bug card), read back from Matplotlib by the checker. The app draws it. */
  chart?: Chart;
  /** The version the card's output was checked on, for output that changes between versions: the pack's language ("3.13": sizes, reference counts, bytecode) or a library it imports ("pandas 3.1"). Shown as a small stamp. */
  version?: string;
  /** Trace cards: the variables shown as the table's columns. */
  watch?: string[];
  /**
   * Trace cards: the table, as each value's repr() text. The first row is the
   * values just before the loop starts, then a row per pass ("\u2013" for a
   * variable that doesn't exist yet). Recorded by running the code.
   */
  rows?: string[][];
  /** Trace cards: the cell the reader fills in, [row, column] counted from 0. Its text is the answer. */
  blank?: [number, number];
  /** Bug cards: `code` with exactly one line corrected. The changed line is the bug the reader taps. */
  fix?: string;
  /** Pretend typing for code that asks the user for input. */
  stdin?: string;
  /** Browser cards (files hold an index.html): the reader's clicks and typing, in order, once the script has run. */
  actions?: PageAction[];
  /** Browser cards: the page afterwards, as DevTools shows it (one element a line, indented, no <script>). */
  page?: string;
  /** The mini-project series this card is a part of (an id from the pack's `series`). Parts sit together, in order. */
  series?: string;
  /** Series parts: the code lines (1-based) that are new in this part, marked with a + on the card. */
  added?: number[];
  /** Syntax cards whose code uses random: the checker seeds random with this, and the output shows one possible run. */
  seed?: number;
  /** Pretend files that exist before the code runs (file name → its text), shown above the code. */
  files?: Record<string, string>;
  tags?: CardTag[];
  /** Overrides the topic's mood for this one card. */
  mood?: Mood;
  /** A short handwritten aside, like a note in the margin ("look at the P!"). */
  note?: string;
  /** Cover cards: the name of an illustration the pack registers in its `images` (from its `art/` folder). */
  image?: string;
  /** Which doodle to draw on the card (a name from src/doodles/doodles.json). */
  doodle?: string;
  /** Packs with a dataset: hidden code that runs before `code` (it changes the data, so the card lists its `tables`). */
  setup?: string;
  /**
   * Packs with a dataset: the tables to show above the code (name → rows in the
   * result text form), when the pack's own tables wouldn't be right. Empty shows none.
   */
  tables?: Record<string, string>;
  /** A heads-up shown on the card where tools differ (e.g. "MySQL ignores case here"). */
  quirk?: string;
}

export interface Topic {
  id: string;
  title: string;
  order?: number;
  /** The topic's card colours (names from src/palette.json); its cards take turns using them. */
  colors?: string[];
  /** A mood every card in this topic wears, unless a card sets its own. */
  mood?: Mood;
}

/** A mini project told over several cards ("Part 2/5"). */
export interface Series {
  id: string;
  title: string;
}

/** Words a pack can rename on its cards: a card type's label, or the try-it label. */
export type LabelKey = CardType | 'try-it';

export interface PackManifest {
  id: string;
  name: string;
  /** One line under the pack's name on the pack picker. */
  tagline?: string;
  /** The pack's poster colours on the picker (names from src/palette.json). Defaults to its first topic's. */
  colors?: string[];
  /** The language the pack's code is written in, which also says how the checker runs it, e.g. "python" or "sql". */
  runner?: string;
  /**
   * What running a card's code gives: "text" (printed output, the default) or
   * "table" (a result table, written as a header line and then one line per
   * row, cells joined by " | ").
   */
  outputFormat?: 'text' | 'table';
  /** The sentence under a wrong answer when the code fails; {name} is the pack's name. Default "{name} stops with a {error}." */
  errorLine?: string;
  /** Over a crash message as the code's runner prints it, when that isn't the pack's name: "Node says". Default "{name} says". */
  says?: string;
  /** Card labels this pack words differently, e.g. { "predict": "What does this return?" }. */
  labels?: Partial<Record<LabelKey, string>>;
  /** The .sql files that build the tables every card's code runs on (SQL packs). */
  dataset?: string[];
  idPrefix?: string;
  /** The learning path, in order. */
  topics: Topic[];
  /** Topics sprinkled into the path instead of walked in order (history, fun facts). */
  sprinkleTopics?: Topic[];
  /** One sprinkle card after every this many path cards. */
  sprinkleEvery?: number;
  /** Multi-part mini projects; their cards say which one they belong to. */
  series?: Series[];
  cardFiles: string[];
}

export interface Pack {
  manifest: PackManifest;
  cards: Card[];
  /** Illustrations by name, as bundled image sources (`import x from './art/x.png'`). */
  images?: Record<string, unknown>;
  /** The pack's dataset, if it has one: table name → its rows in the result text form. */
  tables?: Record<string, string>;
}
