# Python pack: stage 2, thinking like a programmer

The map for topics 18–25. The reader has finished the beginner path (topics
1–17): they can write small programs with variables, loops, functions,
dictionaries, files and modules, and they've built five mini projects.
Stage 2 gives them the tools that make programs **shorter** (comprehensions,
functions as values), **organised** (classes) and **smarter** (recursion,
algorithms). The writers work from this file, so change it here first.

**Status:** done. Waves 5–8 shipped topics 18–25: 240 cards (23 of them put-in-order), plus 43 facts and the stage cover, so the pack has 848 cards. Next: stage 3, good habits (see PLAN.md).

## What stays the same

- One idea per card, plain words, jargon explained the first time.
- About 2/3 active cards (predict, quiz, true/false, spot the bug), 1/3
  teaching cards. One arcade boss per topic, a try-it card last.
- Facts every 5 cards; code up to 7 lines of 34 characters.
- **Review built in.** Stage 2 cards reuse beginner ideas on purpose: lists in
  comprehensions, dictionaries inside classes, files in the projects.

## What's new

- **Levels.** Stage 2 cards are level 2. The harder ones, and each boss,
  are level 3.
- **A new card format: put the lines in order** (wave 5). Stage 2 is less
  about reading one line and more about *structure*: which line comes first
  in a class, where the base case goes in recursion. The card shows the
  lines of a program shuffled. You tap them into the right order, and the
  card then runs the result (its stated output).
  - Indentation stays on each line, so it's a clue, as it is when you code.
  - The checker runs the correct order and confirms its output.
  - The checker also tries every order that swaps two neighbouring lines.
    If one of those works the same, the card has two right answers, so it's
    rejected.
  - Teachers call these Parsons problems, a well-studied way to practise
    program structure without typing.
- **Objects print with a memory address** (`<__main__.Student object at
  0x7f…>`), which changes from run to run. The checker rejects any output
  containing a memory address (built in wave 5), and cards teach `__str__`
  instead.
- **Try-it cards may run to 12 lines** (wave 6), like a series finale: a
  class with two methods doesn't fit in 7.
- **Your own modules** (wave 8, built). A card's `files` may hold a `.py`
  file that its code imports; the app labels it and the card's code `main.py`.
- **Order cards also swap whole blocks** (wave 8): two independent functions
  could trade places and still work, so the checker tries that too.

## The waves

| Wave | Topics | Cards (approx.) | Engine work |
|---|---|---|---|
| 5 | 18 Comprehensions & loop helpers, 19 Functions, the next level | 58 | Put-in-order cards, the memory-address check, the stage cover card |
| 6 | 20 Classes & objects, 21 More about classes | 58 | |
| 7 | 22 Recursion, 23 Algorithm basics | 54 | |
| 8 | 24 Packages & virtual environments, 25 Stage 2 projects | 46 | Importable `.py` files |

That's about 216 path cards plus about 43 facts, so the pack grows from 564
to about **820 cards**. After each wave: a new build, a few days of use, then
adjust the next wave.

---

## 18. Comprehensions & loop helpers (~28 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | The pattern they shorten: an empty list, a `for`, `.append()` (review) | |
| 2 | `[n * 2 for n in marks]`: what to keep, then where it comes from | Reading it left to right as "n times 2, for each n" feels backwards at first: an order card helps |
| 3 | Changing text: `[name.upper() for name in team]` | |
| 4 | Keeping only some: `[m for m in marks if m >= 40]` | |
| 5 | Both at once: change and keep | |
| 6 | `if/else` at the front (level 3): `["pass" if m >= 40 else "fail" for m in marks]` | Putting `else` in the back `if` → SyntaxError |
| 7 | With `range`: `[n * n for n in range(1, 6)]` | |
| 8 | Dictionary comprehensions: `{item: price + 5 for item, price in menu.items()}` | |
| 9 | Set comprehensions (light) | A set's order (print it `sorted`) |
| 10 | `zip()`: walk two lists side by side (names and runs, from the scorecard) | `zip` stops at the shorter list |
| 11 | `any()` and `all()`: the password checker's digit hunt in one line | |
| 12 | `sum()` of a comprehension: `sum([p * 2 for p in prices])` | |
| 13 | When not to: if it doesn't fit on one line, use a loop | Clever code nobody can read |

Try it: prices with tax, and only the snacks under 20. Boss: a dictionary
comprehension with a filter, from a list of balls.

## 19. Functions, the next level (~30 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Keyword arguments in any order (review of topic 11) | |
| 2 | **The shared default list** (level 3): `def add(item, bag=[])` keeps items between calls | The fix is `bag=None`, then make a new list inside |
| 3 | `*args`: any number of arguments, as a tuple: `total(15, 20, 25)` | |
| 4 | `**kwargs` (light): any named arguments, as a dictionary | |
| 5 | `*` in a call spreads a list out: `total(*prices)` (light) | |
| 6 | Functions are values: give one another name, put some in a list | `print(greet)` without `()` shows `<function greet at 0x…>`: taught as a quiz, since the address changes |
| 7 | Passing a function in: `sorted(team, key=len)` | `key=len()` → TypeError |
| 8 | `lambda`: a one-line function with no name, `key=lambda p: p[1]` | |
| 9 | `max()` and `min()` with `key`: the top scorer in one line | |
| 10 | `map()` and `filter()` (light: comprehensions usually read better) | Printing a `map` shows `<map object …>`, not a list |
| 11 | Reading an outside variable works; assigning to it makes a new local one → UnboundLocalError (level 3) | |
| 12 | `global` (light), and why returning a value is better | |
| 13 | A function inside a function (light) | |

Try it: a `best_snack(menu)` with `max` and `key`. Boss: `sorted` with a
lambda on a list of (name, runs) pairs, then the top 3.

## 20. Classes & objects (~30 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Why: a dictionary per student gets messy when it also needs actions | |
| 2 | You've used objects all along: `"chai".upper()` is a method of a text object; `type()` | |
| 3 | `class Student:` and making an object: `riya = Student()` | Forgetting the `()` |
| 4 | `__init__` sets up each new object's data | One underscore each side → TypeError on `Student("Riya")` |
| 5 | `self` is the object itself; `self.name = name` stores it | Forgetting `self` in `def greet():` → TypeError |
| 6 | Attributes: `riya.name`, `riya.marks` | A misspelt attribute → AttributeError |
| 7 | Methods: functions that belong to a class | Calling `greet()` on its own → NameError |
| 8 | Methods that change the object: `account.deposit(100)` | `balance += 100` without `self.` → UnboundLocalError |
| 9 | Many objects from one class, each with its own data | |
| 10 | Objects in a list: loop and call a method on each | |
| 11 | Methods that return values vs ones that print | Print vs return, again (topic 11) |
| 12 | A method can refuse: `withdraw` checks the balance first | |

Try it: a `BankAccount` with deposit and withdraw. Boss: two accounts and a
transfer between them.

## 21. More about classes (~28 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `__str__`: choose what `print(riya)` shows | `__str__` must *return* text; printing inside it fails with TypeError |
| 2 | Two objects with the same data aren't `==` by default (level 3) | |
| 3 | Class attributes: one value shared by every object (`wheels = 4`) | Changing it through one object only changes that object |
| 4 | Inheritance: `class EBike(Bike):` gets all of Bike's methods | |
| 5 | Overriding: the child's method wins | |
| 6 | `super().__init__(...)` runs the parent's setup | Forgetting it → AttributeError on the parent's attribute |
| 7 | `isinstance()` | |
| 8 | A leading underscore, `_balance`, means "please don't touch" (light) | |
| 9 | `@dataclass` (light): a class with `__init__` and a nice print written for you | |
| 10 | When a class helps, and when a function or a dictionary is enough | Making a class for everything |

Try it: a `Pet` and a `Dog(Pet)` that speaks differently. Boss: an override
that calls `super()`: trace what prints.

## 22. Recursion (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A function can call itself | |
| 2 | The base case: when to stop | No base case → RecursionError |
| 3 | A countdown: `countdown(n - 1)` | Not making `n` smaller → RecursionError |
| 4 | Print before vs after the call: the order flips (level 3) | |
| 5 | Returning a value up the chain: factorial, adding up a list | Forgetting `return` on the recursive line → `None` |
| 6 | The call stack, as a pile of plates | |
| 7 | Recursion vs a loop: both work; the loop is often simpler | |
| 8 | Where recursion shines: lists inside lists, like folders inside folders (level 3) | |
| 9 | Python stops at about 1000 calls deep | |

Try it: add up the digits of a number. Boss: how many times does
`fib(4)` call itself? (Count with a counter.)

## 23. Algorithm basics (~30 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | An algorithm is a recipe: exact steps in order | |
| 2 | Linear search: check each item in turn | |
| 3 | Counting steps with a counter: how much work did it do? | |
| 4 | Binary search: halve a **sorted** list each time (finding a number from 1 to 100 in 7 guesses) | Binary search on an unsorted list gives wrong answers |
| 5 | 1,000 items: 1,000 steps vs about 10 | |
| 6 | Big O in plain words: O(1) same time, O(n) grows with the list, O(log n) halving, O(n²) a loop inside a loop | |
| 7 | A loop inside a loop: 10 items → 100 steps | |
| 8 | Sorting by hand: bubble sort in 6 lines | The inner range one too long → IndexError |
| 9 | `in` on a set or a dictionary is instant; on a list it searches | |
| 10 | Python's `sorted` is already fast (links to the Timsort fact) | Writing your own sort for real work |

Step counts are printed, never times: timing changes from run to run.

Try it: count the steps of linear and binary search on your own list. Boss:
four snippets, which one is O(n²)?

## 24. Packages & virtual environments (~16 cards, light)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Your own module: a `.py` file you `import` (needs importable files, wave 8) | |
| 2 | `if __name__ == "__main__":` runs only when the file is run directly | |
| 3 | A package is a folder of modules | |
| 4 | `pip install`, `pip list`, version numbers (review of PyPI) | Typing `pip install` inside Python instead of the terminal |
| 5 | `requirements.txt`: the list of add-ons a project needs | |
| 6 | Virtual environments: each project its own box of add-ons (`python -m venv .venv`) | Installing into a different Python than the one you run |

Terminal commands can't be run by the checker, so this topic is mostly
quiz and true/false cards.

## 25. Stage 2 projects (~30 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | Bank account | a class, methods, refusing an overdraft, `__str__` |
| 2 | The computer guesses *your* number | binary search, `while`, typed "higher"/"lower"; the reverse of guess-the-number (arcade) |
| 3 | Quiz game | a `Question` class, a list of objects, a score |
| 4 | How big is this folder? | recursion over lists inside lists |
| 5 | Contact book | a `Contact` class, comprehensions to search, saved to a file |

---

## Facts for stage 2

About 43 more, in the same three sets. Only well-documented ones. Some fit
this stage's ideas:
- Used in wave 5: al-Khwarizmi and "algorithm", Simula, GNU's recursive name,
  Hoare's quicksort.
- Used in wave 6: Alan Kay naming "object-oriented", Smalltalk at Xerox PARC,
  C with Classes, Java's first name (Oak), Barbara Liskov.
- Used in wave 7: the 2006 Java binary search bug, Dijkstra's café, the
  Tower of Hanoi, Fibonacci numbers in Indian poetry, Knuth's reward
  cheques, binary search's 16 years to a correct version.

## Decided

- **Put-in-order cards:** yes, built in wave 5 (`order` type).
- **Stage cover:** yes. Codex drew it from `art/BRIEF.md`; it opens topic 18.
