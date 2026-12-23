# Python Doom Scroll — project brief

A mobile app where you **doom-scroll to learn**. It's a vertical, swipe-up feed of short cards, like reels, that teaches Python to complete beginners through hooks, tiny code snippets, quizzes, history and fun facts.

Owner: Aayush (aayushgarg293). He is also the first user: he's learning Python from zero with this app. If it turns out good, it launches publicly for his audience (Android first, then iOS).

## Product principles

1. **Hook first.** Every card opens with one line that makes you curious ("This one line breaks most beginners' code"). Tapping/expanding gives the deeper explanation. Two layers: a snippet that stops the thumb, then depth on demand.
2. **Total beginner level.** Assume the reader has never written code. One idea per card. Plain words. Any jargon gets explained the first time it shows up.
3. **Active, not passive.** Quizzes, "what does this print?", spot-the-bug and run-the-code cards make up a big share of the feed. Pure reading is the palate cleanser, not the main course.
4. **Not random: a path.** Cards are tagged by topic + level. The feed follows the beginner path and mixes in review and fun cards.
5. **Never wrong.** Every code card's stated output must be verified by actually running it with Python (see Content pipeline).
6. **Nudge to real coding.** Occasionally a card says "now try this in a real file". The feed pulls you into Python; it doesn't replace coding.

## Tech decisions (already made)

- **React Native + Expo (TypeScript).** One codebase for Android + iOS. Aayush is strong in JS/TS (Node, Next.js). Test on his phone via Expo Go, or the preview APK that CI publishes (same setup as Large Print Word Search).
- **Android first** for the public launch (Play Store); iOS later.
- **Offline-first.** Content ships as JSON inside the app. No backend in v0/v1.
- **Progress stored on device** (AsyncStorage or expo-sqlite). Supabase sync can come later; don't build accounts now.
- **Content packs.** The app engine is topic-agnostic: it reads a pack (`content/packs/<pack-id>/`). Python is pack #1. Future packs could be DSA, Git, SQL. Don't hardcode Python anywhere in the engine.
- **Running Python on-device (v1, not v0):** Pyodide inside a hidden WebView, for "edit & run" cards. Quizzes must never depend on it: their answers are pre-verified at content-build time.

## Card types

v0 (build these first):
- `fact`: fun fact or history (Guido, the name comes from Monty Python, Python 2→3, Zen of Python…)
- `syntax`: one concept in ~10 seconds, with a 1–5 line example
- `predict`: "What does this print?" Show code, user picks from options, reveal + explanation
- `quiz`: multiple choice on a concept
- `truefalse` (added after v0): a statement on a paper chit; drag it left for False, right for True (or tap the buttons)
- `bug` (added in wave 1): spot the bug. Numbered code lines; tap the broken one, then see the fixed line
- `order` (added in wave 5): put it in order. The code's lines come jumbled; tap them in the order they run. `code` is the right order, `output` what it prints. 3–7 lines, and no two neighbouring lines or blocks (like two whole functions) may swap and still print the same (the checker tries every such swap), so there is only one right answer
- `trace` (added in wave 15, shared with the DSA pack): fill the table. A dry run on paper: the code, then a table with one column per `watch`ed variable (1–4), a "before" row with the values just before the first loop starts, then a row per pass (2–7 rows). `rows` hold each value as `repr()` writes it (text keeps its quotes; `–` for a variable that doesn't exist yet). One cell, `blank` [row, column], is a "?" and the reader picks its value from `options`; `answer` is that cell's text. The checker runs the code with a tracing hook (`scripts/tracecheck.py`) and compares the rows exactly; its error prints the real ones. Code may not import `time`/`timeit` (count steps instead)
- `pick` (added in wave 10): which is better? Two snippets that print the same thing, A (`code`) above B (`alt`); tap the one that reads better. `answer` is `"A"` or `"B"`, `output` what both print. A card names the style `rule` the worse one breaks (a ruff code like `"N802"`), or says `"judgement": true` when no linter checks it (a clearer name). Keep each snippet to 4 lines
- `cover` (added for stage 2): opens a stage with one illustration, a title (`hook`) and a line of text (`body`). Its `image` names a PNG in the pack's `art/` folder, which the pack's `index.ts` imports into `images`. Art style and Codex prompts: `content/packs/python/art/BRIEF.md`
- series (added in wave 4): a mini project told over several cards ("Part 2/5"). Not a card type but a field, so every part can still be a predict, bug or syntax card

v1:
- `run`: editable snippet, run it with Pyodide, see output

## Card schema (v0, implemented; keep it pack-agnostic)

Types live in `src/engine/types.ts`; `scripts/verify_cards.py` enforces them.

```json
{
  "id": "py-variables-002",
  "type": "predict",
  "topic": "variables",
  "level": 1,
  "hook": "One variable, two values. Which one wins?",
  "code": "chai_count = 2\nchai_count = 3\nprint(chai_count)",
  "options": ["2", "3", "5", "Error"],
  "answer": "3",
  "explanation": "A variable holds only its latest value. The second line replaced 2 with 3.",
  "body": "Optional deeper text behind \"Tell me more\". Light markdown: `code`, **bold**, *italic*."
}
```

- `answer` is the correct option **written out as text**, not an index. For `predict` it must equal what Python really prints.
- `output` (syntax cards): what the code prints, shown under the code. Verified.
- `error`: the code is meant to crash with this exception (e.g. `"NameError"`). A predict card's answer is then `"Error"`. Verified.
- `traceback` (added in wave 9, needs `error`): the whole message Python prints as the code crashes, shown as a little terminal ("PYTHON SAYS"). The checker saves the code as `main.py`, runs it and compares exactly, after trimming folders and the `^^^` marks under runtime errors (a syntax error keeps its `^`). `--show` prints it, so copy it from there. Predict cards show it after the answer (it would give it away); quiz, true/false and syntax cards show it under the code; bug cards show it in place of the symptom. Keep predict cards with a traceback short, since the card grows after answering.
- `before` (added in wave 11, syntax cards): a refactor. The old code, shown dimmed above `code` ("after"); the checker requires both to print exactly the same.
- `pytest` (added in wave 11): the card's `files` hold a `test_*.py` that imports the card's `code` as `main` (`from main import discount`). The checker runs pytest there and compares its report exactly: any `FAILED …` lines, then the summary (`1 failed, 1 passed`), timing removed. Shown as a terminal line, green or red: under the code on syntax and quiz cards, in place of the symptom on bug cards (whose fix must pass every test), and after the answer on predict cards (whose answer is the summary line). `.py` files may run to 7 lines.
- `mypy` (added in wave 12): what mypy, the type checker, says about the card's `code` (saved as `main.py`): its error lines, then the summary (`Found 1 error in 1 file (checked 1 source file)` or `Success: no issues found in 1 source file`). The checker runs it with no config and no cache and compares exactly; copy it from `--show`. The code still runs as usual, since Python ignores type hints, so a predict card's answer is still what it prints. Shown as a `$ mypy main.py` terminal: under the code on syntax and quiz cards, in place of the symptom on bug cards (mypy must find an error, and none in the fix), and after the answer on predict cards. A card holds `pytest` or `mypy`, not both.
- `memory` (added in wave 13): a picture of memory when the code ends, drawn like on paper: names on the left, an arrow from each to its object, objects as boxes (two names on one list share one box). `{"names": {"order": 1, "snack": 1}, "objects": [{"type": "list", "items": ["'chai'", "2"]}]}`: names map to object numbers; numbers, text, True/False and None inside a container are written in its box, anything else is its own object and the container holds `"#2"` (an arrow to object 2); dicts and objects hold `"key: value"`. The card chooses which names to draw (leave out loop variables); the checker runs the code as `main.py`, draws everything those names reach, numbering objects in the order found, and compares exactly. To get it, put the names in with any numbers and `"objects": []`, and the checker's error prints the real picture. At most 4 names and 5 objects, 6 items a box. Shown under the code on syntax, quiz and true/false cards, after the answer on predict cards, and under the fix on bug cards (it's the fix's memory).
- `version` (added in wave 14): the language version a card's output was checked on (`"3.13"`), for code whose output changes between versions: `sys.getsizeof`, `sys.getrefcount`, `dis`, `__pycache__` names. The checker requires it on such code and refuses a stamped card on any other version, so moving to a new Python means rechecking those cards together. Shown as a small "on Python 3.13" stamp beside the card's label. From wave 18 a stamp can name a library instead (`"pandas 3.1"`, `"NumPy 2.5"`, `"Matplotlib 3.11"`), for the few library outputs that change between its versions (a text column's dtype, `np.float64(…)` inside a list); the checker requires the code to import it and the installed version to match.
- `chart` (added in wave 21): the chart the code draws with Matplotlib (or pandas' `.plot`), which the app draws itself in the card's style: `{"title": "Cups sold", "x": "day", "y": "cups", "marks": [{"kind": "bar", "x": ["Mon", "Tue"], "y": [20, 35]}]}`. The checker runs the code off-screen (`plt.show()` opens nothing), reads back what Matplotlib built and compares exactly (`scripts/chartcheck.py`): title and axis names when set, each `line`, `bar`, `scatter` or `hist` (a histogram's `x` is its bins' edges), a mark's `label` only when a legend shows it, and `ylim` only when the code sets the range. Put in `"chart": {}` and the checker's error prints the real one. One chart, at most 3 marks of 12 points, labels ≤ 8 characters. Shown under the code on syntax, quiz and true/false cards, after the answer on predict cards, and in place of the symptom on bug cards (the broken code's chart; the fix must draw another).
- `stdin`: pretend typing fed to `input()` calls, also shown on the card ("You type: 5, then 5"; spaces at the ends show as ␣). When `input("Prompt? ")` shows a prompt, the checker echoes the typed text after it, as a terminal does, so `output` reads `"Prompt? 5\n…"`.
- `files`: pretend text files that exist before the code runs (`{"orders.txt": "chai\nsamosa\n"}`), shown above the code as little notes. At most 2 files, plain names, ≤ 6 lines each. Every card's code (and fix and proof) runs in a fresh, empty temporary folder holding just those files. A `.py` file there is a module of the card's own: the code can `import` it, and the app shows it as a labelled code block, with the card's code labelled `main.py`.
- Series fields: `series` (a series id; `pack.json` lists each series' `id` and `title`), `added` (code lines new in this part, marked with a + while older lines dim), `seed` (syntax cards using `random`: the checker seeds random first, and the output is labelled "one possible run"). A series' parts sit together in one card file; part numbers come from that order, and the feed never drops a fact card in the middle. The last part is a try-it card with the whole program, which may run to 12 lines. Each part's code stands alone: stand-ins (`secret = 7`) replace what later parts add.
- `tags`: currently only `"try-it"` (a "now try this in a real file" nudge). A try-it card shows a whole program to type out, so its code may run to 12 lines.
- `truefalse` cards: `hook` is the statement, `answer` is `"True"` or `"False"`, no `options`. Optional `proof`: hidden code the checker runs, which must print the answer (`print(...)` → `True`/`False`). Add one whenever the claim can be shown in code.
- Look fields (any card): `mood` (`"arcade"` or `"zine"`, see Design), `note` (a handwritten margin scribble, ≤ 6 words, e.g. "look at the P!"), `doodle` (a name from `src/doodles/doodles.json`; defaults by card type).
- No `pack` field: a card's pack is its folder. Each pack has `content/packs/<id>/pack.json` (name, topic path in order, sprinkle topics like history, `sprinkleEvery`, `cardFiles`) and an `index.ts` that imports every card file. Every topic lists its `colors` (names from `src/palette.json`) and may set a `mood` for all its cards.
- `bug` cards: `fix` is `code` with exactly one line changed; that line is the answer (the app works it out, so no `options`/`answer`). The card shows the symptom: `error` (it crashes) or `output` (what it wrongly prints, `""` for nothing). The checker runs both versions: the broken one must fail that way, the fix must run and behave differently.
- Required per type: cover → hook, image; fact → hook, body; syntax → hook, code, body (+ output if it prints); predict → code, options, answer, explanation; quiz → options, answer, explanation; truefalse → answer, explanation; bug → code, fix, explanation (+ error or output); order → hook, code, output, explanation; pick → hook, code, alt, answer, explanation (+ output if it prints, + rule or judgement).

Fields that don't apply to a type are simply omitted. Give each card a stable `id`, since progress is keyed on it.

**Packs other than Python** (added with the SQL pack): the app opens on a pack picker (one poster per pack, in its `colors`, with its `tagline`), and each pack keeps its own progress and resume point. `pack.json` says how its code runs (`runner`: `"python"`, `"sql"` or `"javascript"`) and may reword cards (`labels`, `errorLine`). A SQL pack has `"outputFormat": "table"`: results are tables written as a header line and one line per row, cells joined by ` | ` (`"name | marks\nMeera | 91"`). It ships a small `dataset` (`data/*.sql`; the app's copy, `data/tables.json`, is rebuilt with `python3 scripts/verify_cards.py --write-tables`), and a card shows the tables its code names above the code. SQL-only card fields: `setup` (hidden SQL run first; the card then lists its `tables`), `tables` (table name → rows, checked), `quirk` (a heads-up where PostgreSQL, MySQL and SQLite differ). The checker runs SQL in SQLite and cross-checks it in DuckDB (`scripts/sqlcheck.py`, `pip install -r scripts/requirements.txt`). Plan: `content/packs/sql/PLAN.md`.

**JavaScript packs** (`"runner": "javascript"`): the checker saves each card's code as `main.js` in a fresh temporary folder and runs `node main.js`, with `scripts/js_prelude.cjs` preloaded to report any crash's name (even inside a promise) and to seed `Math.random` for `seed` cards. Outputs and options are exactly what Node's `console.log` prints (`[ 1, 2, 3 ]`, `{ name: 'Riya' }`, `Chai { price: 15 }`). Errors are checked by name (`ReferenceError`, `TypeError`, `SyntaxError`, `RangeError`). Code using `Math.random`, timers or `Date` runs 12 times and must print the same. A true/false `proof` prints `true`/`false`. No `stdin` on JavaScript cards. A `traceback` is what Node prints as the code crashes (the quoted line and its `^`, the error, the `at …` lines), shown under the pack's `says` ("Node says"); the checker runs the code without the prelude's crash report and compares exactly, after trimming folders, Node's own `node:internal` frames and its closing version line. Trace cards work too: `scripts/js_trace.cjs` records the table with Node's inspector, stepping through the first `for`/`while` loop's function. Values are written as `util.inspect` writes them (`'chai'`, `[ 1, 2 ]`). A `for…of` variable's value in a row is the one it had in that pass. A watched name can't be made inside the loop's body, since it's gone when a pass ends. No `do…while`. CI pins Node 26 (`NODE_MAJOR` in the checker; another major is an error in CI, a warning locally). Names in camelCase (`chaiCount`), single quotes, semicolons, `const` first. Browser cards (stage 2): a card whose `files` hold an `index.html` (ending in `<script src="main.js"></script>`, no other script) runs its code on that page in [jsdom](https://github.com/jsdom/jsdom) (`scripts/js_browser.cjs`, a pinned dev dependency, so `npm ci` first): `document` and `window` exist, `fetch` reads the card's own files (404 for any other name, `TypeError` for another site). `actions` (1–4, `{"click": "#add"}` or `{"type": "Riya", "into": "#name"}`, a simple `#id`/`.class`/tag selector) run once the script settles, each firing what a browser would (typing replaces the box's text a letter at a time, firing `input` per letter); an error in a handler is a crash, and so is a form sent without `event.preventDefault()` (a browser would load a new page). `localStorage` starts empty each run. No `await` outside a function: a page's classic `<script>` refuses it, so put it in an `async function` and call it. `page` is the body afterwards as DevTools shows it (one element a line, two-space indent, no `<script>`), checked exactly; on a bug card it's the fix's page. Shown as THE PAGE NOW (after the answer on predict and bug cards). A browser card's `traceback` is what the browser console says (`Uncaught TypeError: …` and the `at` lines in the card's own files), under "The console says". Copy `page` and `traceback` from the checker's error or `--show`. Plan: `content/packs/javascript/PLAN.md`.

## Design (chosen: "D", home look + moods)

Decided with Aayush on a mockup canvas (four directions compared; D won). Keep to it.

- **Home look:** each card is a bold full-colour poster in its **topic's colours** (cards in a topic take turns, never the same colour twice in a row). Big Bricolage Grotesque hooks, dark code blocks, tilted sticker-style answer buttons with hard shadows, handwritten (Kalam) verdict stamps and margin notes, light print grain.
- **Code font:** JetBrains Mono with its ligatures removed (`assets/fonts/`, made by `scripts/make_code_font.py`), so `>=` and `!=` never turn into ≥ and ≠ that a beginner can't type.
- **Palette** (`src/palette.json`): haldi, sindoor, peacock, neel, gulabi, cobalt, mint, ink. Topic colours: Meet Python = mint/neel/sindoor, Variables = haldi/gulabi/peacock; pick 3 for each new topic.
- **Moods** change the costume, never the bones (same header, label, hook, buttons): `arcade` (neon CRT, pixel-font labels only, chiptune sounds) for games/"level up" content; `zine` (paper, tape, Rozha One hooks, tabla/manjira sounds) for history and stories. Aim for roughly 1 card in 8 wearing a mood.
- **Doodles** are drawn in code (`src/doodles/doodles.json`, measured by `scripts/measure_doodles.js`) and draw themselves when a card comes on screen. AI-made illustrations only for a few hero images (chapter covers, app icon), in a matching style.
- **Sounds** are synthesised by `scripts/make_sounds.py` (pop/bell/thump at home; blip/levelup/hit in arcade; tabla/manjira in zine), with a mute switch on every card.
- **No Hindi/Hinglish phrases in the UI for now** (Aayush's call: he'll decide later, while using the app, where a light touch fits). Verdicts are plain and quiet ("Correct", "Not quite, it's 3"). Indian-flavoured names in code examples (`chai_count`, `samosa_price`) stay, per the writing style.
- **Nothing on a card moves while you read it.** Revealing an answer or "tell me more" only adds below; the question and options keep their place.

## Beginner topic path (Python pack)

1. What Python is, `print()`, running code
2. Variables & assignment
3. Numbers & arithmetic
4. Strings (quotes, joining, f-strings, len, slicing basics)
5. Input & type conversion
6. Booleans & comparisons
7. `if` / `elif` / `else`
8. Lists
9. `for` loops, `range`
10. `while` loops
11. Functions (def, parameters, return)
12. Dictionaries
13. Tuples & sets (light)
14. Errors & try/except (light)
15. Files (read/write a text file)
16. Modules & imports (random, math)
17. Mini project cards (guess-the-number, tip calculator, etc.)

History & fun-fact cards are sprinkled throughout and aren't tied to the path.

After topic 17, later stages continue in the same feed (outline in `content/packs/python/PLAN.md`; the detailed maps for stages 2–5 are `STAGE2.md` to `STAGE5.md` beside it): thinking like a programmer (OOP, comprehensions, recursion, algorithm basics), good habits (style, debugging, testing), how Python works inside (names vs objects, memory, bytecode), and famous libraries (NumPy, pandas, Matplotlib). Deep data structures and algorithms get their own pack.

## Writing style for cards

- Hook: ≤ 12 words, curiosity-driven, no jargon.
- Body: ≤ ~60 words. Short sentences.
- Code: 1–7 lines (aim for 5; try-it cards up to 12), everyday names with a light Indian flavour (`chai_count`, `virat_runs`, `train_seats`, `samosa_price`), never `foo`/`x` unless the card is about naming.
- Friendly, a little playful, never condescending.
- Every `predict`/`quiz` card has a one-line explanation of *why*.

## Feed algorithm (v0 simple, v1 smarter)

- v0: walk the path in order, inserting a `fact` card roughly every 4–5 cards.
- v1: mix ≈ 60% current level, ≈ 20% review (cards answered wrong come back, spaced-repetition style), ≈ 20% fun/history. Advance level when the user gets most of a topic right.

## Content pipeline

- Cards live in `content/packs/python/cards/*.json` (split by topic), listed in `pack.json` and imported in the pack's `index.ts`.
- `scripts/verify_cards.py` (`npm run cards`) runs every card's `code` with real Python and checks printed output against `answer`/`output`, crashes against `error`, plus unique ids, required/unknown fields, duplicate hooks and the writing limits. Code that uses `random` or sets runs 12 times and must print the same thing every time (print `sorted(...)`, `len(...)` or an always-true check, never a raw random value or a set of words). Output that shows a memory address (`object at 0x…`) is refused, since it changes every run. The checker's tools, [ruff](https://docs.astral.sh/ruff/), pytest and [mypy](https://mypy-lang.org/), and the libraries cards may import (NumPy, pandas, Matplotlib, from stage 5) are pinned in `requirements-dev.txt` (`pip install -r requirements-dev.txt`). A card importing a library runs only when the installed version equals the pin, so moving a pin means rechecking those cards together; a library card's printed lines warn past 34 characters. Cards are checked four at a time (`CARD_WORKERS`), about 15 seconds for the whole pack. Pick cards are checked with ruff: both snippets must print the same, the better one must be clean (E, W, F, N and A rules; blank-line rules only when named), and a named `rule` must really flag the worse one. `--show` prints what each card's code prints (and the traceback of code that crashes). CI fails on any error.
- Generate content in batches by topic. Quality over quantity: grow to ~200 → ~1,000 → 5,000 only after the formats feel good in daily use.

## Roadmap

**Version 0 (personal, use daily for a week)**
- Expo app skeleton (TypeScript), full-screen vertical paging feed with smooth snap scrolling
- 4 card types: fact, syntax, predict, quiz
- Expand-to-read-more on cards; tap-to-answer with instant feedback
- Local progress: seen / answered / correct per card id; resume where you left off
- ~200 beginner cards covering topics 1–7 + facts, all verified by the script
- Dark theme, big readable monospace code blocks, works one-handed

**Version 1**
- `run` (Pyodide WebView), `series` cards
- Spaced-repetition review + level progression
- Topic map / progress screen, streaks
- Grow to ~1,000 cards (full path)

**Launch build**
- Name + branding, icon, onboarding
- Play Store listing (Android first), then iOS
- Keep growing toward 5,000 cards; best cards double as reels/carousels for Aayush's channels

## Working agreements

- Don't ask for permission on routine steps; make the calls and report at the end.
- Never put API keys or secrets in this repo.
- Commit in small, meaningful steps with clear messages.
