# Python Doom Scroll

Doom-scroll your way into Python. A reel-style feed of tiny cards (hooks, snippets, "what does this print?" quizzes, history and fun facts) for complete beginners.

Built with React Native + Expo (SDK 58, TypeScript). Android first. See [`CLAUDE.md`](CLAUDE.md) for the full plan.

**Status:** Version 0, first slice: the swipe feed, 4 card types, progress saved on the phone, and 33 cards (Meet Python, Variables, Python history), every one checked with real Python.

## Try it on your phone

**Preview APK (easiest).** Every push builds an Android APK. Each branch has its own pre-release, tagged `preview-<branch>` (the branch name in lower case, with `/` and other symbols turned into `-`; `claude/charming-hawking-sscbh9` → `preview-claude-charming-hawking-sscbh9`), so builds of different branches never overwrite each other's link. Open that page under **Releases** on your Android phone, tap the `.apk`, and allow installs from your browser when asked. The run's summary page on GitHub Actions also shows the link.

Preview APKs are signed with the app's own **preview key**, not Expo's shared debug key: some phones (a Vivo X300 for one) refuse to install APKs signed with that public key. See [Preview signing key](#preview-signing-key).

**Expo Go (for quick changes).**

```bash
npm install
```

```bash
npx expo start
```

Then scan the QR code with the Expo Go app (phone and computer on the same Wi-Fi).

## How a card works

Cards are JSON files in `content/packs/python/cards/`. A "what does this print?" card looks like this:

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
  "explanation": "A variable holds only its latest value. The second line replaced 2 with 3."
}
```

| Field | What it's for |
|---|---|
| `id` | Never changes; progress is saved against it |
| `type` | `fact`, `syntax` (learn), `predict` (what does this print?), `quiz`, `truefalse`, `bug`, `order` (put the lines in order), `cover` |
| `hook` | The one curious line shown first (12 words max) |
| `code` | 1–7 lines of Python |
| `options`, `answer` | The choices, and the right one written out exactly |
| `output` | What a `syntax` or `order` card's code prints (or what a bug card wrongly prints) |
| `error` | The code is meant to crash with this error, e.g. `NameError` |
| `traceback` | The full message Python prints as it crashes (code saved as `main.py`), shown like a terminal; verified exactly |
| `stdin` | Pretend typing, for code that uses `input()` |
| `files` | Pretend files the code reads or imports (file name → text), shown above the code; a `.py` file is a module the code can `import` |
| `fix` | Bug cards: the code with its one broken line corrected |
| `before` | Refactor cards: the old code, shown dimmed above `code`; both must print the same |
| `pytest` | What pytest reports for the card's `test_*.py` files (which import `code` as `main`); verified exactly |
| `mypy` | What mypy reports for the card's `code`, saved as `main.py` (error lines, then the summary); verified exactly |
| `memory` | A picture of memory when the code ends (the fix's, on bug cards): `names` (name → object number) and `objects` (boxes). The card picks the names; the checker takes the picture from a real run and compares exactly |
| `version` | The version the card's output was checked on: the language (`"3.13"`), required for code that prints sizes, reference counts or bytecode, or a library the card imports (`"pandas 3.1"`, `"NumPy 2.5"`); shown as a small stamp |
| `alt` | Pick cards: snippet B (`code` is snippet A); both print the same |
| `rule` / `judgement` | Pick cards: the ruff rule the worse snippet breaks, or `true` for a judgement call no linter checks |
| `series`, `added` | Mini-project parts: which series, and which code lines are new in this part |
| `image` | Cover cards: the illustration's name (a PNG in the pack's `art/` folder) |
| `seed` | Fixes `random` for a sample run of a program (series finales) |
| `explanation` | One line on *why* (predict and quiz) |
| `body` | The deeper explanation behind "Explain it" / "Tell me more" |
| `proof` | True/false cards: hidden code that must print the answer (`True` or `False`) |
| `mood` | `arcade` or `zine`: dresses this card in a different look and sounds |
| `note` | A short handwritten note in the margin |
| `doodle` | Which hand-drawn doodle to show (see `src/doodles/doodles.json`) |
| `setup`, `tables`, `quirk` | SQL packs: hidden SQL run first, the tables the card shows, and a heads-up where databases differ |

## The card checker

```bash
pip install -r requirements-dev.txt   # ruff, pytest and mypy, which the checker runs, and NumPy, pandas and Matplotlib, which cards import
npm run cards
```

It runs every card's code with real Python and fails if a stated answer or output is wrong, a crash card doesn't crash (or crashes differently), an id or hook is duplicated, a field is misspelled, or a writing limit is broken. Add `--show` to see what each card's code prints:

```bash
python3 scripts/verify_cards.py --show
```

SQL cards run in SQLite (Python's built-in `sqlite3`) and are cross-checked in DuckDB, so they behave the same in PostgreSQL and MySQL. Install it once:

```bash
pip install -r scripts/requirements.txt
```

All checks (cards, types, lint, tests):

```bash
npm run check
```

## Preview signing key

CI signs every preview APK with this app's own key (`CN=Python Doom Scroll Preview`), kept in two repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `PREVIEW_KEYSTORE_BASE64` | the PKCS12 keystore, base64-encoded (key alias `preview`) |
| `PREVIEW_KEYSTORE_PASSWORD` | its password |

Without them the APK job fails on purpose. Keep a private backup of the keystore: if it's lost, a new key means uninstalling the app (and its progress) once. This key is only for preview builds; the Play Store release will get its own upload key.

## Project layout

```
content/packs/<pack>/      pack.json (topic path and colours), index.ts, cards/*.json
content/packs/sql/data/     the SQL pack's tables (*.sql) and the app's copy (tables.json)
src/engine/                card types, feed order, progress, code colouring (no Python-specific logic)
src/components/            the feed screen, pager and card views
src/theme.ts               the home look and the moods (colours, fonts, words, sounds)
src/palette.json           the colour names topics use
src/doodles/doodles.json   hand-drawn doodles as SVG strokes
assets/sounds/             sound effects, made by scripts/make_sounds.py
scripts/verify_cards.py    the card checker
scripts/sqlcheck.py        the checker's SQL part (SQLite + DuckDB cross-checks)
scripts/make_sounds.py     synthesises the sound effects
scripts/measure_doodles.js measures doodle strokes after editing them
```
