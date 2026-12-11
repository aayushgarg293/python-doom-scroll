# Python Doom Scroll

Doom-scroll your way into Python. A reel-style feed of tiny cards (hooks, snippets, "what does this print?" quizzes, history and fun facts) for complete beginners.

Built with React Native + Expo (SDK 58, TypeScript). Android first. See [`CLAUDE.md`](CLAUDE.md) for the full plan.

**Status:** Version 0, first slice: the swipe feed, 4 card types, progress saved on the phone, and 33 cards (Meet Python, Variables, Python history), every one checked with real Python.

## Try it on your phone

**Preview APK (easiest).** Every push builds an Android APK. Open the repo's **Releases → preview** page on your Android phone, tap the `.apk`, and allow installs from your browser when asked.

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
| `type` | `fact`, `syntax` (learn), `predict` (what does this print?), `quiz` |
| `hook` | The one curious line shown first (12 words max) |
| `code` | 1–5 lines of Python |
| `options`, `answer` | The choices, and the right one written out exactly |
| `output` | What a `syntax` card's code prints |
| `error` | The code is meant to crash with this error, e.g. `NameError` |
| `stdin` | Pretend typing, for code that uses `input()` |
| `explanation` | One line on *why* (predict and quiz) |
| `body` | The deeper explanation behind "Explain it" / "Tell me more" |

## The card checker

```bash
npm run cards
```

It runs every card's code with real Python and fails if a stated answer or output is wrong, a crash card doesn't crash (or crashes differently), an id or hook is duplicated, a field is misspelled, or a writing limit is broken. Add `--show` to see what each card's code prints:

```bash
python3 scripts/verify_cards.py --show
```

All checks (cards, types, lint, tests):

```bash
npm run check
```

## Project layout

```
content/packs/<pack>/      pack.json (topic path), index.ts, cards/*.json
src/engine/                card types, feed order, progress, code colouring (no Python-specific logic)
src/components/            the feed screen and card views
scripts/verify_cards.py    the card checker
```
