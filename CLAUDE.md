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

- **React Native + Expo (TypeScript).** One codebase for Android + iOS. Aayush is strong in JS/TS (Node, Next.js). Test on his phone via Expo Go during development.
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

v1:
- `bug`: spot-the-bug, tap the broken line
- `run`: editable snippet, run it with Pyodide, see output
- `series`: multi-part story cards ("Part 2/5: how Python runs your code")

## Card schema (draft — refine as needed, keep it pack-agnostic)

```json
{
  "id": "py-variables-003",
  "pack": "python",
  "type": "predict",
  "topic": "variables",
  "level": 1,
  "hook": "One variable, two values. Which one wins?",
  "body": "Short explanation shown after expanding / answering. Markdown allowed.",
  "code": "chai_count = 2\nchai_count = 3\nprint(chai_count)",
  "options": ["2", "3", "5", "Error"],
  "answer": 1,
  "verifiedOutput": "3",
  "explanation": "A variable holds only its latest value. The second line replaced 2 with 3.",
  "tags": ["beginner", "assignment"],
  "seriesId": null,
  "seriesPart": null
}
```

Fields that don't apply to a type are simply omitted. Give each card a stable `id`, since progress is keyed on it.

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

## Writing style for cards

- Hook: ≤ 12 words, curiosity-driven, no jargon.
- Body: ≤ ~60 words. Short sentences.
- Code: 1–5 lines, everyday names with a light Indian flavour (`chai_count`, `virat_runs`, `train_seats`, `samosa_price`), never `foo`/`x` unless the card is about naming.
- Friendly, a little playful, never condescending.
- Every `predict`/`quiz` card has a one-line explanation of *why*.

## Feed algorithm (v0 simple, v1 smarter)

- v0: walk the path in order, inserting a `fact` card roughly every 4–5 cards.
- v1: mix ≈ 60% current level, ≈ 20% review (cards answered wrong come back, spaced-repetition style), ≈ 20% fun/history. Advance level when the user gets most of a topic right.

## Content pipeline

- Cards live in `content/packs/python/*.json` (split by topic).
- Write a script (`scripts/verify_cards.py`) that runs every card's `code` with real Python, compares stdout to `verifiedOutput`, and checks that `answer` points to the matching option for `predict` cards. CI/precommit should fail on any mismatch.
- Also check: unique ids, required fields per type, no duplicate hooks.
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
- `bug`, `run` (Pyodide WebView), `series` cards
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
