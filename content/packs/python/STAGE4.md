# Python pack: stage 4, how Python works inside

This is the map for topics 34–42.

By now the reader writes, tests and tidies real programs. Stage 4 opens the bonnet. What is a variable, really? Why does changing one list change "another"? Where does memory go, and how does a `for` loop know what comes next? What does `len()` actually call, and what happens between pressing Run and seeing output?

These are the questions that turn "it works, somehow" into "I know *why* it works", and they're asked in every interview that goes past the basics. The writers work from this file, so make changes here first.

**Status:** approved by Aayush (the full nine topics, with memory pictures). Wave 13 (memory pictures, topics 34–35, 7 facts), wave 14 (version stamps, topics 36–37, 8 facts), wave 15 (trace cards, topics 38–39, 8 facts), wave 16 (topics 40–41, 8 facts) and wave 17 (topic 42's four project series, 8 facts) bring the pack to 1,367 cards. **Stage 4 is done**, except its cover illustration, which waits on a Codex image (prompt in `art/BRIEF.md`).

## What stays the same

- **Cards:** one idea per card, in plain words. Explain any jargon the first time it appears.
- **Mix:** about 2/3 active cards and 1/3 teaching cards. Each topic gets one arcade boss card, and a try-it card comes last.
- **Levels:** level 2 cards, with harder cards and bosses at level 3.
- **Limits:** a fact every 5 cards. Code runs to 7 lines of 34 characters, or 12 lines on a try-it card.
- **Never wrong, even about the inside.** Every claim about memory or speed is shown by running code, never asserted. Speed is shown by counting steps or bytes, never by timing, since times change every run.

## Earlier topics this builds on

Stage 4 deepens these, so it shouldn't repeat them:

- Topic 8: two names, one list (`py-lists-031`, `-032`), and `sorted()` making a copy.
- Topic 3 and topic 6: `0.1 + 0.2` isn't exactly `0.3`.
- Topic 19: a mutable default argument (`py-functions2-002`), the `None` check, functions as values, and reading versus changing an outside variable.
- Topic 20: `id()` met once, and objects that carry data.
- Topic 21: `@dataclass`.

## What's new

### Memory pictures: the `memory` field (wave 13)

Stage 4's signature card. Below the code, the card draws what is in memory when the code ends: **names** on the left, **objects** as boxes on the right, and an arrow from each name to its object. Two names pointing at one list is something you *see*, not something you're told.

- The checker runs the code and takes the picture itself, from the names the code made. It numbers objects in the order they're found, never by memory address. The card stores the picture (copied from `--show`, like a traceback), and the checker requires an exact match. So the picture is never drawn by hand and can't be wrong.
- What's drawn: every name the code made (not modules, functions or names starting with `_`), and every object those names reach. Numbers, text, `True`/`False` and `None` inside a container are written inside its box; everything else gets its own box and an arrow. Two names on one number still share one box, so `b = a` shows one `300` with two arrows.
- Limits: up to 4 names and 5 boxes, so it fits on a phone.
- Where it shows: under the code on syntax, quiz and true/false cards; after the answer on predict cards (the reveal: "here's what really happened"); and under the fix on bug cards.

### Version stamps: the `version` field (wave 14)

Some things are true of one Python version only: how many bytes a list takes (`sys.getsizeof([])` is 56 on Python 3.13), reference counts, bytecode names (`LOAD_FAST_LOAD_FAST` is new in 3.13), the `cpython-313` in a `.pyc` file's name. Cards about these carry `"version": "3.13"` (first called `python`; renamed to match the DSA pack, which shares the engine).

- The app shows a small "on Python 3.13" stamp, so nobody is surprised when their own computer prints a different number.
- The checker refuses such a card when it runs on any other version. It also refuses code using `sys.getsizeof`, `sys.getrefcount`, `dis` or `__pycache__` without the stamp, so a version-bound claim can't slip in unmarked.
- CI already pins Python 3.13. When we move to 3.14, these cards get rechecked and restamped together.

### Step-by-step: the `trace` card (wave 15)

The DSA pack built a `trace` card, approved by Aayush: the code, a table of chosen variables after each step, and one cell to fill in. Stage 4 reuses it rather than inventing another. It's ideal for generators (what does `next()` give the third time?), for how a `for` loop asks for the next item, and for the order in which `with` runs its setup and cleanup.

- Ported in wave 15 rather than merged: the DSA branch also carries the SQL engine and the pack picker, so only the trace card's own pieces came over (`scripts/tracecheck.py` and its tests, `src/engine/trace.ts`, `TraceTable`), file for file, so a later merge of the two branches meets the same code. The version stamp was renamed `version` here to match.
- What it traces: the **first loop** in the code (in the first function call where it runs, or the module), one row before the loop and one at the end of each pass. So a generator is traced through the `for` loop that uses it (`for n in countdown(3):` with `n` and `total` watched), not through its own `yield` lines. Inner loops belong to the outer pass.

## Traps for writers (checked on Python 3.13)

- **Identical numbers typed in one file are merged.** `a = 1000` then `b = 1000` gives `a is b` → **True** in a script, because Python stores equal constants once. Built at run time (`int("1000")`), two 1000s are separate objects (`False`). Small numbers (−5 to 256) are always shared. Never teach "big numbers are never shared" with typed-in numbers. The real lesson: `is` asks "same object?", which is almost never what you mean for numbers or text, so use `==`.
- `n is 5` also prints `SyntaxWarning: "is" with 'int' literal. Did you mean "=="?`, but to the error stream, which cards don't show. Say it in a body; don't show it as output.
- `id()` numbers and memory addresses change every run: compare them (`id(a) == id(b)`), never print them.
- Sizes and reference counts need the version stamp. `range(10**9)` is 48 bytes; a list of a million numbers is millions. That contrast is a great card.
- Garbage collection: only show what CPython does every time (an object goes the moment its last name does, shown with `__del__` printing). Don't print `gc.collect()` counts, which depend on what else is in memory.

## The waves

| Wave | Topics | Cards (approx.) | Engine work |
|---|---|---|---|
| 13 | 34 Names & objects, 35 Mutable vs immutable | 48 | `memory` pictures |
| 14 | 36 Copies, 37 Memory | 46 | `version` stamps |
| 15 | 38 Iterators & generators, 39 Magic methods | 50 | `trace` cards (ported from the DSA branch) |
| 16 | 40 Numbers & text inside, 41 From source to running | 46 | none |
| 17 | 42 Stage 4 projects, plus facts | 26 | none |

That's about 215 path cards plus about 40 facts, taking the pack from 1,101 to about **1,360 cards**, and a stage cover (Codex, same style).

---

## 34. Names & objects (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A variable is a name tag tied to an object, not a box holding a value (memory picture) | "a variable stores the value" |
| 2 | `b = a` ties a second tag to the *same* object; nothing is copied | Thinking `=` copies |
| 3 | Rebinding moves a tag (`a = a + 1` makes a new object); changing (`.append`) alters the object both tags share | Mixing up "rebind" and "change" |
| 4 | `id()` is an object's identity: `id(a) == id(b)` means one object | |
| 5 | `is` asks "same object?", `==` asks "equal value?": two equal lists, `==` True, `is` False | Using `is` for values |
| 6 | Always `is None`, never `== None` (and why: None is one single object) | |
| 7 | Passing to a function passes the tag: a function can change your list, but rebinding inside doesn't reach you | "Python copies arguments" / "Python passes references, so I can rebind" |
| 8 | Everything is an object, even functions, classes and modules (`type(print)`) | |

Boss: a memory picture with three names, two lists and a function call; which names end up sharing? Try-it: draw the picture on paper first, then check it with `id()`.

## 35. Mutable vs immutable (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Some objects can change (list, dict, set), some never can (int, float, str, tuple, bool) | |
| 2 | String methods hand back a *new* string: `name.upper()` alone changes nothing | Expecting `name.upper()` to change `name` |
| 3 | `+=` on a list changes it in place; on a string or tuple it builds a new object (memory picture before/after) | |
| 4 | A tuple can't change, but a list *inside* it can | "Tuples are frozen all the way down" |
| 5 | The mutable default argument, now with the picture: one list, made once, shared by every call | (revisits topic 19 with the *why*) |
| 6 | Dict keys and set items must be unchangeable: `{[1, 2]: "x"}` is a TypeError, "unhashable"; a tuple works | |
| 7 | Why it matters: safe to share an immutable value; a mutable one needs care | |

Boss: `+=` on a list inside a tuple (it changes the list *and* raises a TypeError: a famous puzzle, verified). Try-it: a function that must not change its argument, and how to prove it doesn't.

## 36. Copies, shallow and deep (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Three ways to copy a list: `.copy()`, `list(a)`, `a[:]` (memory picture: two boxes now) | |
| 2 | A copy is *shallow*: the outer list is new, the lists inside are shared | "copy() copies everything" |
| 3 | The grid trap: `[[0] * 3] * 3` is one row three times; change one cell, three change | |
| 4 | The fix: `[[0] * 3 for _ in range(3)]` | |
| 5 | `copy.deepcopy` copies all the way down | |
| 6 | Dicts too: `.copy()` of a dict of lists | |
| 7 | When to copy: before changing something you were handed | Copying "just in case" everywhere |

Boss: a seat chart made with the grid trap; one booking fills a whole column. Find the line. Try-it: build the grid both ways, print after one booking.

## 37. Memory (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Python counts how many names (and containers) point at each object: reference counting, in plain words | |
| 2 | `del name` removes a tag, not the object; the object goes when its last tag does (shown with `__del__` printing "gone") | "del deletes the object" |
| 3 | Leaving a function drops its names, so its objects can go | |
| 4 | Cycles: two objects pointing at each other never hit zero; the garbage collector finds them (concept, plus a picture) | |
| 5 | How big is it? `sys.getsizeof` (version-stamped): a list holds tags, not the objects themselves | |
| 6 | `range(10**9)` is tiny, a list of a million numbers is huge: don't build lists you only loop over once | Building big lists to loop once |
| 7 | Lists grow in steps (spare room), which is why `.append` is fast (size jumps, stamped) | |

Boss: a quiz on which line frees the big list. Try-it: compare `sys.getsizeof` of a list and a range of the same numbers.

## 38. Iterators & generators (~26 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | What `for` really does: `iter()` once, then `next()` until `StopIteration` (trace card) | |
| 2 | An iterator is used up: loop over a `zip` or `map` twice and the second loop is empty | "I can reuse it" |
| 3 | `yield` makes a generator function: it pauses and resumes (trace card: which line runs on each `next()`) | |
| 4 | Lazy: nothing inside runs until you ask, so a generator can be endless (`itertools.count`, `islice`) | |
| 5 | Generator expressions: `sum(p * 2 for p in prices)`, no list built | |
| 6 | Generator pipelines over a file: read, clean, filter, one line at a time (`files`) | Reading a whole huge file into a list |
| 7 | `range`, `enumerate`, `zip`, `map` are all lazy | |

Boss: a generator with a `print` before each `yield`; what prints, in what order, when only two items are taken? Try-it: your own `countdown(n)` generator.

## 39. Magic methods (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `len(x)` calls `x.__len__()`: "dunder" (double underscore) methods are how built-ins talk to your objects | |
| 2 | `__repr__` and `__str__`: why a list of your objects prints as `<Order object at …>` (the checker refuses addresses, so show the fixed version) | |
| 3 | `==` calls `__eq__`; without it, two equal-looking objects aren't equal (and `@dataclass` writes it for you) | |
| 4 | `+` calls `__add__`: add two `Money` objects | |
| 5 | `in` and `[]` call `__contains__` and `__getitem__` | |
| 6 | `__iter__` makes your class loopable (links to topic 38) | |
| 7 | `with` calls `__enter__` and `__exit__`: write a tiny one that prints "open" and "close", even when an error happens | |
| 8 | Truthiness: empty lists, `0`, `""` and `None` are falsy; `__bool__`/`__len__` decide for your objects | `if items == []` |

Boss: a class with `__eq__` but a `print` that surprises (which method ran?). Try-it: a `Money` class with `__add__`, `__eq__` and `__repr__`.

## 40. Numbers & text inside (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Whole numbers have no limit: `2 ** 100` just works | "ints overflow" |
| 2 | Floats are stored in binary, so 0.1 is really `0.1000000000000000055…` (`f"{0.1:.20f}"`) | (the *why* behind topic 3) |
| 3 | Floats have edges: `1e308 * 10` is `inf` | |
| 4 | Money: `Decimal("0.10")` is exact (and why the quotes matter); `Fraction(1, 3)` | `Decimal(0.1)` |
| 5 | Text is Unicode: `ord("A")` is 65, `chr(8377)` is ₹ | |
| 6 | Characters vs bytes: `len("₹")` is 1, `len("₹".encode())` is 3 (UTF-8) | "1 character = 1 byte" |
| 7 | Dicts and sets find keys by hashing, so `in` on a set takes one step where a list checks every item (count the steps, don't time them) | |
| 8 | Dicts remember the order you added keys (since Python 3.7) | |

Boss: a bill in floats that's off by a paisa, fixed with Decimal. Try-it: the same bill in float and in Decimal, side by side.

## 41. From source to running (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Pressing Run: your text is read, turned into **bytecode** (simple instructions), then run by the interpreter loop | "Python runs my text line by line" |
| 2 | See the bytecode: `dis` (stamped; show `[i.opname for i in dis.get_instructions(f)]`, which fits a card) | |
| 3 | A SyntaxError stops everything before line 1 runs: the whole file is read first (links to topic 26) | |
| 4 | `__pycache__` and `.pyc` files: saved bytecode for imported modules (stamped: `cpython-313`) | |
| 5 | CPython is the usual Python; PyPy, MicroPython (on tiny boards) are others | |
| 6 | The GIL in plain words: one thread runs Python bytecode at a time in standard CPython; Python 3.13 added an experimental build without it | "threads make Python code faster" |
| 7 | Why `if __name__ == "__main__":` works (revisits topic 24 with the why) | |

Boss: which runs first, the SyntaxError on line 5 or the print on line 1? Try-it: `dis` your own two-line function and read the instructions.

## 42. Stage 4 projects (~26 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | The shared seat chart | a booking bug from the grid trap, found with memory pictures, fixed with real copies (topics 34–36) |
| 2 | A Money class | `Decimal` inside, `__add__`, `__eq__`, `__repr__`, tested (topics 39–40, 31) |
| 3 | Your own range | an iterator class with `__iter__`/`__next__`, then the same in five lines as a generator (topic 38) |
| 4 | A lazy log reader | a generator pipeline over a log file: read, clean, filter, count, never holding the whole file (topics 38, 15) |

---

## Facts for stage 4

About 40, in the same three sets (history, world, stories). Use well-documented ones only. Check each against a source before it goes in, and give writers the checked list (as in wave 12) rather than asking them to recall. Ideas that fit this stage:

- CPython is written in C; Guido van Rossum started it in late 1989, and the first release (0.9.0) came in February 1991.
- PyPy is a Python written in Python (RPython) with a just-in-time compiler.
- MicroPython, by Damien George (2014, from a Kickstarter), runs on tiny boards like the Raspberry Pi Pico.
- Python 3.13 (2024) added an experimental build without the GIL (PEP 703) and an experimental JIT compiler (PEP 744).
- Dicts keep insertion order: an implementation detail in CPython 3.6, a language guarantee from 3.7.
- Python 3.11 was much faster than 3.10 (the "Faster CPython" project, often quoted as 10–60% depending on the task).
- IEEE 754, the floating-point standard behind `0.1 + 0.2`, dates from 1985.
- The Patriot missile failure at Dhahran (1991) came from a timing error that built up through a number that binary can't store exactly (0.1 seconds).
- Unicode began around 1987–1991; UTF-8 was designed by Ken Thompson and Rob Pike in 1992, reportedly sketched on a diner placemat.
- The ₹ sign was chosen in 2010 (designed by D. Udaya Kumar) and added to Unicode in 2010 (6.0).

## Questions for Aayush

1. **Size.** Nine topics and about 215 cards, like stages 2 and 3? Or a lighter stage 4 (say topics 34, 35, 36, 38, 39 and the projects, about 140 cards) to reach stage 5 (NumPy, pandas, charts) sooner?
2. **Memory pictures.** Build the `memory` card (names on the left, boxes on the right, arrows between, drawn from a real run)? It's the stage's biggest engine job and its best teaching tool.
3. **Trace cards.** Reuse the DSA pack's approved `trace` card? (Done in wave 15: ported rather than merged.)
4. **Stage cover.** Another Codex illustration in the same style? I'll add a prompt to `art/BRIEF.md`: the snake opening a little door in its own side, with gears and labelled boxes inside.
