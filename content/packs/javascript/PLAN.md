# JavaScript pack: content plan

The map for the JavaScript pack, pack #3 in the same app, beside Python and
SQL on the pack picker. Each pack keeps its own progress. The writers work from
this file, so change it here first.

**Status:** plan approved by Aayush. Stage 1 (waves 1–5) is written: topics
1–16 (483 cards, including the five project series, 33 parts), with "Node
says" (rule 11) on 30 cards and six trace cards (rule 12). Stage 2, the
browser, is written too (waves 6–8): topics 17–22, 154 cards (Meet the page
24, Find things 27, Change the page 28, Events 28, fetch & JSON 24, and
three page projects, 23 parts: a tip calculator, a to-do list and a chai
menu loaded from `menu.json`), every one run on a page in jsdom. With 121
facts, the pack has 758 cards.

## Who it's for

Someone whose first programming language is JavaScript and who has never
written code. Same level as the Python pack: one idea per card, plain words,
jargon explained the first time it shows up. Nothing assumes Python or SQL.

The goal: by the end of topic 16 they can write small programs that hold data
in arrays and objects, transform it with `map` / `filter` / `reduce`, handle
errors, and wait for something slow with `async` / `await`. Then they're ready
for the browser (a later stage) or Node.

## How a JavaScript card works

- **Code runs in Node**, as a file: the checker saves the code as `main.js` in
  a fresh, empty temporary folder and runs `node main.js`, exactly what a
  learner does on a computer. (A plain `.js` file, so the same rules as a
  beginner's own file. Top-level `await` works too: Node runs such a file as
  a module.)
- **What does this print?** The output is whatever `console.log` prints,
  character for character, **as Node prints it**. Options and outputs use that
  exact text:
  - text on its own prints bare: `console.log('chai')` → `chai`
  - arrays print with spaces inside the brackets: `[ 1, 2, 3 ]`
  - text inside an array or object gets single quotes: `[ 'chai', 'samosa' ]`
  - objects: `{ name: 'Riya', marks: 82 }`; an instance of a class:
    `Chai { price: 15 }`; an empty array `[]`, an empty object `{}`
  - several things in one `console.log` are joined by single spaces
  - `undefined`, `null`, `NaN`, `true`, `false` print as those words
  - promises: `Promise { 'chai' }`, `Promise { <pending> }`
  - long arrays (more than 6 numbers, or over ~72 characters) break into
    several lines in columns: avoid them on predict cards
- **Errors** are checked by name: `ReferenceError`, `TypeError`,
  `SyntaxError` (and `RangeError` in topic 13). The card says the name; the
  predict answer is then `"Error"`, as in Python. The card's line under a
  wrong answer reads "JavaScript stops with a TypeError."
- **No typing in.** Node has no simple `input()`; reading the keyboard needs
  callbacks or `await` and comes much later. Values are written into the
  code instead (`let guess = 7;`). So JavaScript cards never use `stdin`.
- **No browser, no DOM** in this version: Node can't check `document`,
  `alert` or `prompt`. See "Later: the browser".

## How every card is checked ("never wrong")

`npm run cards` (`scripts/verify_cards.py`) handles a pack with
`"runner": "javascript"` like this:

1. Runs every card's `code` (and a bug card's `fix`, and a true/false card's
   `proof`) with Node in a fresh temporary folder, holding the card's `files`
   if it has any.
2. A small preloaded helper (`node --require`, never shown on the card)
   catches any crash, including a crash inside a promise, and reports the
   error's name. So a `SyntaxError` before the first line runs, a
   `TypeError` halfway through, and an `await` that fails are all checked.
3. Compares what `console.log` printed with `output` / `answer`, exactly.
4. Code that uses `Math.random`, `setTimeout`, `setInterval` or `Date` runs 12
   times and must print the same thing every time, so a card can't be right
   by luck. (Several `setTimeout`s with different delays are steady; two with
   the same delay run in the order they were set, which is steady too.)
5. `seed` works for JavaScript too: the helper swaps `Math.random` for a
   seeded one, so a series finale prints one fixed sample run, labelled "one
   possible run".
6. True/false `proof` code must print `true` or `false` (lowercase, as
   JavaScript does); the checker matches it to the card's True / False.
7. Order cards: swapping two neighbouring lines or blocks must not print the
   same. For JavaScript a block includes its closing `}` line, so swapping two
   whole functions is tried too. Lines that are only `}` are interchangeable
   tiles, which is fine: the answer is compared as text.
8. Colour is switched off (`NO_COLOR`), the time zone is UTC, and each run
   stops after 5 seconds.
9. **One Node version:** CI pins **Node 26** (the current LTS), because
   `console.log`'s formatting can change between major versions. The checker
   refuses to vouch for JavaScript cards on another major: an error in CI, a
   warning on a laptop.
10. Python-only fields are refused in a JavaScript pack: `stdin`, `pytest`,
    `mypy`, `memory` and the `version` stamp, along with pick and trace cards.
11. **"NODE SAYS"** (added after wave 5): a card's `traceback` is what Node
    prints as the code crashes, shown as a little terminal like the Python
    pack's. The checker runs the code again without the prelude's crash
    report, trims the card's folder from paths, drops Node's own
    `node:internal` frames and its `Node.js v26…` line, and compares exactly.
12. **Trace cards** (added after wave 5): "fill the table", as in the Python
    pack. `scripts/js_trace.cjs` records the table with Node's inspector: it
    stops at the first loop, then steps over one statement at a time in that
    function, taking a row before the loop and one as each pass ends. Values
    are as `util.inspect` writes them. JavaScript's block scopes add two
    rules: a `for…of` variable shows the value it had in its pass, and a name
    made inside the body can't be watched (it's gone when the pass ends).

All the existing checks still apply: ids, required fields, duplicate hooks,
word limits, **34 characters a line, 7 lines** (try-it cards 12), options
that match, series rules.

## Writing style for JavaScript cards

Same as CLAUDE.md, plus:

- **Names in camelCase**, JavaScript's habit, with the same light Indian
  flavour: `chaiCount`, `viratRuns`, `trainSeats`, `samosaPrice`. Never
  `foo`, `x` or `a` unless the card is about naming. No Hindi or Hinglish
  words in hooks, bodies or explanations: plain English, as in the other packs.
- **Single quotes** for text (`'chai'`), because that's how Node prints text
  inside arrays and objects, so code and output look alike. Template literals
  (backticks) from topic 4 on. Double quotes appear on the cards that teach
  them.
- **Semicolons** at the end of statements, every time.
- **`const` by default, `let` when the value changes.** `var` only on a card
  that explains why old code has it.
- **Two-space indents.** `if (...) {` braces on the same line.
- The 34-character line is tight with `console.log(` taking 12: keep names
  short, give the value its own line (`const total = a + b;` then
  `console.log(total);`), never cram.
- `console.log` is the only output. No `alert`, `document`, `window`, `prompt`.
- Explanations point at the values: "`'5' + 2` joins text, so it's `52`, not 7."

## Card-type mix per topic

The Python pack's beginner topics came out at about 38% predict, 27% syntax,
16% true/false, 11% quiz and, from lists on, 11% bug. Same here, with a few
order cards now that the type exists:

| Type | Share | Notes |
|---|---|---|
| predict (what does this print?) | ~35% | The main course. JavaScript's surprises live here (`'5' + 2`, `[10, 9, 1].sort()`) |
| syntax (learn) | ~25% | One idea, the code and what it prints |
| true/false | ~13% | With a `proof` whenever the claim can run |
| quiz | ~10% | Concepts that don't run (what `const` promises, when to use `===`) |
| bug (spot the bug) | ~10% | From topic 2 on. `=` in an `if`, `.length()`, a missing `return` in an arrow function |
| order (put it in order) | ~5% | From topic 7 on, 1–3 per topic |
| try-it | 1 per topic | Last card: "make `hello.js` and run `node hello.js`" (Node from nodejs.org) |

One arcade "boss" card near the end of each topic (level 2). Topics come in
order; ideas from earlier topics come back on purpose (arrays inside loops,
objects inside `map`). Level 2 marks the harder cards in each topic.

## Beginner path (topics 1–16)

Colours are names from `src/palette.json`, three per topic, never the same
three as the topic before.

| # | Topic (id) | Colours | Cards |
|---|---|---|---|
| 1 | Meet JavaScript (`basics`) | haldi, neel, gulabi | ~16 |
| 2 | `let` & `const` (`variables`) | peacock, haldi, sindoor | ~20 |
| 3 | Numbers (`numbers`) | cobalt, mint, haldi | ~28 |
| 4 | Strings & template literals (`strings`) | gulabi, peacock, neel | ~30 |
| 5 | Comparisons (`comparisons`) | mint, sindoor, cobalt | ~28 |
| 6 | Truthy & falsy (`truthy`) | neel, gulabi, haldi | ~22 |
| 7 | `if` (`ifelse`) | sindoor, mint, peacock | ~28 |
| 8 | Arrays (`arrays`) | haldi, cobalt, gulabi | ~34 |
| 9 | Loops (`loops`) | peacock, neel, mint | ~34 |
| 10 | Functions & arrow functions (`functions`) | gulabi, haldi, cobalt | ~38 |
| 11 | Objects (`objects`) | mint, neel, sindoor | ~32 |
| 12 | Array methods (`arraymethods`) | cobalt, gulabi, peacock | ~32 |
| 13 | Errors & `try` / `catch` (`errors`) | sindoor, haldi, neel | ~26 |
| 14 | Classes, light (`classes`) | peacock, gulabi, mint | ~22 |
| 15 | `async` / `await` & promises, light (`async`) | neel, mint, haldi | ~22 |
| 16 | Mini projects (`projects`, 5 series) | sindoor, cobalt, mint | ~32 |

About **444 path cards plus ~90 facts ≈ 530 cards**, the size of the Python
beginner path (564).

### 1. Meet JavaScript (~16)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Your first line: `console.log('Hello, world!');` | |
| 2 | What JavaScript is: the language of web pages, and (with Node) of servers and apps too | Thinking it's Java |
| 3 | `console.log` shows what's inside the brackets | |
| 4 | Text in quotes is shown as is; maths without quotes is worked out | `console.log('2 + 3')` |
| 5 | Two `console.log` lines → two lines | |
| 6 | Several things in one `console.log`, joined with spaces | |
| 7 | `//` comments, and `/* */` (light) | |
| 8 | JavaScript is case-sensitive: `Console.log` → ReferenceError | |
| 9 | A missing quote or bracket → SyntaxError, and nothing runs | |
| 10 | The `;` at the end of a statement (a habit we keep) | |
| 11 | Code runs top to bottom | |
| 12 | Where JavaScript runs: every browser, and Node on your computer | |
| 13 | Files end in `.js`; run one with `node hello.js` | |

Try it: install Node, make `hello.js`, print your name.

### 2. `let` & `const` (~20)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `let chaiCount = 2;` makes a variable, a named box for a value | |
| 2 | Use the name without quotes | `console.log('chaiCount')` prints the word |
| 3 | `let` can change: `chaiCount = 3;` (no `let` the second time) | |
| 4 | `let` twice for one name → SyntaxError | |
| 5 | `const` can never be given a new value → TypeError | |
| 6 | `const` needs a value straight away → SyntaxError | `const total;` |
| 7 | Using a name before it exists → ReferenceError | Typos in names |
| 8 | Use a variable to update itself: `score = score + 4;` | |
| 9 | camelCase names; no spaces, no starting digit, no `-` | `let samosa-price` |
| 10 | Pick `const` first, `let` when it must change (quiz) | |
| 11 | `var` is the old way you'll see in old code (light) | |
| 12 | A variable with no value yet is `undefined` | |

### 3. Numbers (~28)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `+ - * /` and brackets first | |
| 2 | Division keeps the decimals: `7 / 2` is `3.5` | Expecting 3 |
| 3 | `%` gives the remainder (odd/even, leftover samosas) | |
| 4 | `**` for powers | `^` isn't a power |
| 5 | `+=`, `-=`, `++`, `--` | |
| 6 | One kind of number: whole and decimal are the same type | |
| 7 | `0.1 + 0.2` isn't exactly `0.3` (level 2) | |
| 8 | `Math.round`, `Math.floor`, `Math.ceil` | |
| 9 | `.toFixed(2)` for money, and it gives text (level 2) | `price.toFixed(2) + 1` |
| 10 | `Math.max`, `Math.min` | |
| 11 | `NaN`: "not a number", from maths on nonsense | |
| 12 | `1 / 0` is `Infinity`, not an error | Expecting a crash |
| 13 | `typeof 42` is `'number'` | |

### 4. Strings & template literals (~30)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Single and double quotes both work; match them | |
| 2 | An apostrophe inside single quotes breaks it | `'Riya's chai'` |
| 3 | `+` joins text | Forgetting the space |
| 4 | **`'5' + 2` is `'52'`**: text wins with `+` | The most famous JavaScript surprise |
| 5 | But `'5' * 2` is `10` (and `'5' - 2` is `3`) | |
| 6 | Template literals: backticks and `${}` | |
| 7 | `${}` only works in backticks | `'Hi ${name}'` prints the `${}` |
| 8 | Maths inside `${}` | |
| 9 | `.length`, with no brackets | `.length()` → TypeError |
| 10 | Positions from 0: `name[0]`; `.at(-1)` for the last | Counting from 1 |
| 11 | `name[10]` past the end is `undefined`, not an error | |
| 12 | `.toUpperCase()`, `.toLowerCase()`, `.trim()` | Forgetting the `()` |
| 13 | `.includes()`, `.startsWith()` | |
| 14 | `.slice(1, 3)`: the end isn't included | |
| 15 | Text can't be changed in place (level 2) | `name[0] = 'R'` silently does nothing |
| 16 | `Number('42')`, `String(42)`; `Number('42px')` is `NaN` | |

### 5. Comparisons (~28)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `>`, `<`, `>=`, `<=` give `true` or `false` | |
| 2 | **`===` checks equal**, `!==` not equal | `=` gives a value, it doesn't compare |
| 3 | **`==` vs `===`**: `'5' == 5` is `true`, `'5' === 5` is `false` | |
| 4 | `==` converts first, with odd results: `0 == ''`, `null == undefined` (level 2) | |
| 5 | Always use `===` (quiz) | |
| 6 | Text compares letter by letter: `'10' < '9'` is `true` (level 2) | Comparing numbers stored as text |
| 7 | Capitals come before small letters: `'Zoya' < 'arjun'` | |
| 8 | `NaN === NaN` is `false`; use `Number.isNaN` (level 2) | |
| 9 | `&&`: both must be true | |
| 10 | `\|\|`: either is enough | |
| 11 | `!` flips | |
| 12 | `&&` before `\|\|`, and brackets to make it clear | |
| 13 | `typeof true` is `'boolean'` | |

### 6. Truthy & falsy (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Any value can act as true or false; `Boolean(value)` shows which | |
| 2 | The falsy list: `false`, `0`, `''`, `null`, `undefined`, `NaN` | |
| 3 | Everything else is truthy, even `'0'`, `'false'`, `[]` and `{}` (level 2) | `'0'` feels false |
| 4 | `!!value` as a short way to see it (light) | |
| 5 | `null` vs `undefined`: "empty on purpose" vs "never set" | |
| 6 | `\|\|` gives back a value, not just `true`: `name \|\| 'guest'` | |
| 7 | The trap: `count \|\| 10` replaces a real `0` | |
| 8 | `??` only replaces `null` and `undefined` | |
| 9 | `&&` gives back a value too (light) | |

### 7. `if` (~28)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `if (condition) { ... }` | |
| 2 | Brackets around the condition, braces around the block | `if marks > 40 {` → SyntaxError |
| 3 | `else` | |
| 4 | `else if` chains: the first true one wins | Order of the checks |
| 5 | **`if (score = 100)`** sets instead of compares | A classic bug card |
| 6 | Truthy in an `if`: `if (name)` checks it's not empty | |
| 7 | `&&` / `\|\|` in conditions | |
| 8 | Nested `if` (light) | |
| 9 | A `let` made inside the braces doesn't exist outside → ReferenceError | |
| 10 | The ternary: `marks >= 40 ? 'pass' : 'fail'` (light) | |
| 11 | `switch` (light, one or two cards) | Forgetting `break` |

### 8. Arrays (~34)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `[ ]` and commas; how Node prints them: `[ 1, 2, 3 ]` | |
| 2 | Text inside prints with single quotes: `[ 'chai', 'samosa' ]` | |
| 3 | `[0]` first, `.at(-1)` last | Counting from 1 |
| 4 | `.length` | `team[team.length]` is `undefined` |
| 5 | Past the end gives `undefined`, not an error | |
| 6 | Change one: `scores[1] = 90;` | |
| 7 | `.push()` adds to the end, `.pop()` takes from the end | |
| 8 | `.unshift()`, `.shift()` (light) | |
| 9 | A `const` array can still change inside (level 2) | `const` means "same array", not "frozen" |
| 10 | `.includes()`, `.indexOf()` and its `-1` | |
| 11 | `.slice()` | |
| 12 | `.join(', ')` and `'a,b'.split(',')` | |
| 13 | **`[10, 9, 1].sort()` gives `[ 1, 10, 9 ]`** (level 2) | Sorting numbers as text (fixed in topic 12) |
| 14 | Two names, one array: `b = a` then `b.push()` changes `a` (level 2) | Copy with `[...a]` |
| 15 | `typeof []` is `'object'`; `Array.isArray` (light) | |
| 16 | `[1, 2] + [3]` is `'1,23'` (fun, level 2) | |

### 9. Loops (~34)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `for (let i = 0; i < 5; i++)`: start, keep going while, step | |
| 2 | `i < 5` runs 5 times; `i <= 5` runs 6 | Off by one |
| 3 | Counting down, counting in 2s | |
| 4 | `for...of` gives each item of an array | |
| 5 | `for...of` over text gives each letter | |
| 6 | Running total: `let total = 0;` before the loop | Putting it inside the loop |
| 7 | Counting with an `if` inside | |
| 8 | Building a new array with `.push()` in a loop | |
| 9 | **`for...in` on an array gives the positions, as text** (level 2) | Mixing up `in` and `of` |
| 10 | `while` keeps going while the condition is true | Forgetting to change it (a quiz: cards can't run forever) |
| 11 | `break` and `continue` | |
| 12 | A loop inside a loop (level 2) | Miscounting the inner runs |
| 13 | `const` in `for...of` is fine; `const i` in a counting loop → TypeError | |

### 10. Functions & arrow functions (~38)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `function greet() { ... }` names a block; `greet()` runs it | |
| 2 | Defining doesn't run it | |
| 3 | Parameters | |
| 4 | `return` hands a value back | **Log vs return**: `const total = add(2, 3);` is `undefined` when it only logs |
| 5 | No `return` → `undefined` | |
| 6 | `return` ends the function at once | |
| 7 | Too few arguments: the missing ones are `undefined`, no error | Expecting a crash (Python would) |
| 8 | Too many: the extras are ignored | |
| 9 | Default values: `function greet(name = 'friend')` | |
| 10 | A function declaration can be called above where it's written | |
| 11 | Variables made inside don't exist outside → ReferenceError | |
| 12 | A function stored in a `const` | |
| 13 | Arrow functions: `const double = (n) => n * 2;` | |
| 14 | One-line arrows return by themselves | |
| 15 | **Add `{ }` and you must write `return`** (level 2) | The arrow-function bug card |
| 16 | Calling a `const` arrow before its line → ReferenceError (level 2) | |
| 17 | Functions are values: pass one to another (sets up topic 12) | |
| 18 | Calling something that isn't a function → TypeError | `console.log(total())` when total is a number |

### 11. Objects (~32)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `{ name: 'Riya', marks: 82 }`, printed exactly like that | |
| 2 | Dot access: `student.name` | |
| 3 | A missing key gives `undefined`, not an error | |
| 4 | Add or change: `student.city = 'Pune';` | |
| 5 | Brackets with a key in a variable: `menu[item]` | `menu.item` looks for a key called "item" |
| 6 | `delete` (light) | |
| 7 | A `const` object can still change inside | |
| 8 | Reading a key of `undefined` → TypeError | `student.address.city` |
| 9 | `?.` reads safely (light) | |
| 10 | Arrays of objects, objects holding arrays | |
| 11 | `Object.keys`, `Object.values`, `Object.entries` with `for...of` | |
| 12 | Shorthand: `{ name, marks }` (light) | |
| 13 | Destructuring: `const { name } = student;` (light) | |
| 14 | Two objects that look the same aren't `===` (level 2) | |
| 15 | Copy with `{ ...student }` (level 2) | |
| 16 | A function inside an object: a method (light; `this` waits for topic 14) | |
| 17 | `JSON.stringify` turns an object into text (light) | |

### 12. Array methods (~32)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `.forEach()` runs a function for each item | |
| 2 | `.map()` makes a new array of changed items | Expecting it to change the old one |
| 3 | `.filter()` keeps the items that pass | |
| 4 | `.find()` gives the first match, or `undefined` | Expecting an array |
| 5 | `.some()`, `.every()` (light) | |
| 6 | `.reduce()` with a starting value: totals | Forgetting the starting value |
| 7 | **`map` with `{ }` and no `return`** gives `[ undefined, undefined ]` | Bug card |
| 8 | Chaining: `.filter().map()` | |
| 9 | `.sort((a, b) => a - b)` fixes topic 8's number sort | |
| 10 | `.sort()` changes the array itself (level 2) | |
| 11 | `.reduce()` on an empty array with no start → TypeError (level 2) | |
| 12 | `map` on an array of objects: pull out one key | |

### 13. Errors & `try` / `catch` (~26)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | An error has a name and a message; the name tells you what kind | Panicking at red text |
| 2 | Recap: ReferenceError (unknown name), TypeError (wrong kind of value), SyntaxError (broken grammar) | |
| 3 | `Cannot read properties of undefined`: the most common TypeError | |
| 4 | `try { } catch (error) { }` keeps the program going | |
| 5 | `error.name` and `error.message` | |
| 6 | Code after the crash inside `try` doesn't run | |
| 7 | A SyntaxError can't be caught by the same file's `try` (level 2) | |
| 8 | `JSON.parse` on bad text → SyntaxError, caught | |
| 9 | `throw new Error('Out of chai')` makes your own | |
| 10 | `finally` (light) | |
| 11 | RangeError (light): `(5).toFixed(200)` | |
| 12 | Don't catch and hide everything (quiz) | Empty `catch` |

### 14. Classes, light (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A class is a template; `new` makes an object from it | |
| 2 | `constructor` and `this.price = price` | |
| 3 | Node prints the class name: `Chai { price: 15 }` | |
| 4 | Methods | |
| 5 | Forgetting `new` → TypeError | |
| 6 | Forgetting `this.` → ReferenceError | |
| 7 | Each object keeps its own values | |
| 8 | `extends` and `super` (light) | |
| 9 | When a plain object is enough (quiz) | |

### 15. `async` / `await` & promises, light (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `setTimeout(fn, 1000)` runs later; the code below doesn't wait | Expecting A B C, getting A C B |
| 2 | Even `setTimeout(fn, 0)` runs after the rest | |
| 3 | Shorter delays run first | |
| 4 | A promise is a receipt for a value that comes later | |
| 5 | `.then()` | |
| 6 | An `async` function always gives back a promise: `Promise { 'chai' }` | |
| 7 | `await` waits for it | Forgetting `await` prints `Promise { <pending> }` |
| 8 | A `wait(ms)` helper with `new Promise` and `setTimeout` (shown, not built) | |
| 9 | `try` / `catch` around `await` | |
| 10 | `Promise.all` (light) | |

Delays stay small (≤ 1 second) so the checker stays fast.

### 16. Mini projects (5 series, ~32)

Each project is a series of 5–7 parts ("Part 2/6"); each part adds a few
lines (`added`) and is an active card where it can be. The last part is a
try-it card with the whole program, up to 12 lines. No typing in, so a
"user's" choices sit in a variable or an array.

| # | Series | Builds on | Parts, roughly |
|---|---|---|---|
| 1 | Password checker | strings, `.length`, `.includes`, loops, functions | too short? → has a digit (loop over letters) → not `'password123'` → a `checkPassword()` function → test three passwords → whole program |
| 2 | Chai stall bill | objects, arrays, `reduce`, `toFixed`, template literals | menu object → one order → array of orders → total with `reduce` → add a tip, round → a neat bill → whole program |
| 3 | Cricket scorecard | array methods, objects | runs array → total and average → top scorer with `find` → fifties with `filter` → `map` to scorecard lines → whole program |
| 4 | Guess the number (arcade) | loops, `if`, `Math.random` | fixed secret → one guess, higher/lower → guesses from an array in a loop → count tries, `break` → random secret (seeded sample run) → whole program |
| 5 | Chai order tracker | classes, `async` / `await`, `try` / `catch` | an `Order` class → a `ready()` method → `setTimeout` to make chai → `await` each order → out-of-stock throws, caught → whole program |

## Facts (sprinkled every 5 cards, ~90)

Three sets, taking turns, as in the Python pack. Only well-documented facts;
each gets a source check while writing.

**JavaScript's story** (zine mood):

- Brendan Eich wrote the first version in **10 days**, in May 1995, at Netscape.
- It was called Mocha, then LiveScript, then **JavaScript**: the name came
  from a deal with Sun Microsystems, to ride Java's popularity. The two
  languages are unrelated ("Java is to JavaScript as car is to carpet").
- It shipped in Netscape Navigator 2.0; Microsoft made its own copy, JScript,
  for Internet Explorer 3 in 1996.
- To stop the copies drifting apart, it was standardised as **ECMAScript**
  (1997). The official name isn't JavaScript because Sun, now Oracle, owns
  that trademark. In 2024 Deno asked the US trademark office to cancel it.
- The planned ES4 was abandoned in 2008; ES5 came in 2009.
- ES2015 (ES6) was the big update: `let`, `const`, arrow functions, classes,
  template literals, promises. Since then a new version comes out every year.
- `typeof null` is `'object'`: a bug from the first version, kept because
  fixing it would break old websites.
- 2008: Google Chrome and its V8 engine made JavaScript many times faster.
- 2009: Ryan Dahl built **Node.js** on V8, taking JavaScript off the browser.
- 2010: npm, now one of the world's largest collections of shared code.
- JSON, the format apps use to send data, grew out of JavaScript's object
  syntax; Douglas Crockford named and popularised it.
- 2012: Microsoft releases TypeScript, JavaScript with types (this app is
  written in it).
- Brendan Eich later co-founded Mozilla (Firefox) and Brave.

**JavaScript in the wild:**

- It runs on about 98% of websites.
- It's been the most used language in Stack Overflow's developer survey for
  over a decade.
- Desktop apps like VS Code, Slack and Discord are built on Electron:
  JavaScript plus a browser engine.
- Phone apps (React Native, like this one), servers (Node), games, even
  robots and microcontrollers.
- Atwood's Law (2007): "any application that can be written in JavaScript,
  will eventually be written in JavaScript."

**Web stories** (the web JavaScript grew up in):

- 1991: Tim Berners-Lee puts the first website online.
- 1993: Mosaic, the browser that made the web popular; its makers went on to
  start Netscape.
- 2004–2005: Gmail and Google Maps update without reloading the page; the
  trick gets a name, AJAX.
- 2012: Gary Bernhardt's "Wat" talk, laughing at `[] + {}`.
- 2016: left-pad, 11 lines of code, is deleted from npm and breaks
  thousands of projects.

## Waves

| Wave | Topics | Cards (approx.) |
|---|---|---|
| 1 | 1 Meet JavaScript, 2 `let` & `const`, 3 Numbers, 4 Strings | 94 + 19 facts |
| 2 | 5 Comparisons, 6 Truthy & falsy, 7 `if` | 78 + 16 facts |
| 3 | 8 Arrays, 9 Loops, 10 Functions | 106 + 21 facts |
| 4 | 11 Objects, 12 Array methods, 13 Errors | 90 + 18 facts |
| 5 | 14 Classes, 15 `async` / `await`, 16 Mini projects | 76 + 16 facts |

Each wave, as in the Python and SQL packs: one writer per topic, each editing
only its own card file (`cards/NN-topic.json`, ids `js-<topic>-NNN`); every
card reviewed against this plan; one commit per topic; checks green before a
push. Writers check their pack quickly with
`python3 scripts/verify_cards.py --pack javascript`. The pack joins the
pack picker with wave 1.

## Engine work

- **Checker:** the `javascript` runner described above, plus unit tests.
- **CI:** pin Node 26 for the card checks.
- **Code colouring:** a JavaScript tokenizer beside the Python and SQL ones
  (`src/engine/highlight/`): keywords, strings and template literals,
  numbers, `//` comments.
- **Pack files:** `pack.json` (`"runner": "javascript"`, `"idPrefix": "js-"`,
  `"sprinkleEvery": 5`), `index.ts`, and the pack in `content/packs/index.ts`.
- **CLAUDE.md:** a short paragraph on JavaScript packs, as the SQL pack added.

## Stage 2: the browser (topics 17–22)

Where JavaScript was born: a web page. After topic 16 the reader knows the
language; now it moves things on a page. Same pace, mix and style as stage 1,
with the page itself on the card.

### How a browser card works

- **The page:** a card whose `files` hold an `index.html` is a browser card.
  The app shows the HTML as a labelled code block, then `main.js` under it.
  Pages stay tiny (≤ 6 lines, a heading, a button, a list), and end with
  `<script src="main.js"></script>`, the way a real page loads its script.
- **Running it:** the checker builds the page in **jsdom**, a pretend browser
  for Node, so `document` and `window` exist, then runs `main.js` with Node as
  usual. Everything from stage 1 still works (Node says, traces, `seed`).
- **Clicks and typing:** `actions`, run in order after the script: `{"click":
  "#add"}` clicks the element, `{"type": "Riya", "into": "#name"}` types over
  the box's text a letter at a time, firing `input` per letter. Shown under the code: "Then you
  type Riya into #name, then click #add". At most 4. An error in a handler
  is a crash, as in stage 1.
- **The page afterwards:** `page`, the body's HTML once the script and the
  actions have run (the `<script>` tag left out), checked exactly. Shown as
  "THE PAGE NOW" under the code (after the answer on predict cards). Answers
  are still what `console.log` prints, so every card is checked the same way.
- **Crashes:** a `traceback` is what the browser's console says ("Uncaught
  TypeError: …" and the `at` lines in the card's own code), shown under "The
  console says", since that's where a page's errors go.
- **fetch:** `fetch('menu.json')` gets the card's own file, the way a small
  web server would; a missing file is a 404. Nothing goes out to the internet,
  so no API keys and no surprises.
- Not in this stage: CSS layout, `alert()`, page loads and `DOMContentLoaded`
  (the script sits at the end of the body), frameworks.

### 17. Meet the page (~20)

HTML in two minutes: tags, `id`, `class`; the `<script>` tag at the end of
the body; `document` is the page; `document.title`; DevTools' console as the
`console.log` they already know. Facts: Tim Berners-Lee's first page, Netscape.

### 18. Find things (~24)

`document.querySelector('#bill')`, by tag, by class; `null` when nothing
matches (and the TypeError after it); `querySelectorAll` and looping over it;
`textContent` to read; `.value` of an input; ids are unique.

### 19. Change the page (~26)

Set `textContent`; `classList.add/remove/toggle`; `style.color`;
`createElement`, `append`, `remove`; `innerHTML` and why `textContent` is
safer for user text; building a list from an array (stage 1's loops pay off).

### 20. Events (~28)

`addEventListener('click', …)`; the handler runs later, not now; a counter;
the event object, `event.target`; `input` events and live text; forms:
`submit` and `preventDefault()`; one handler for many buttons. Bugs: calling
the handler (`onClick()`) instead of passing it, a listener on `null`.

### 21. fetch & JSON (~22)

`fetch` returns a promise (stage 1's `async` pays off); `await res.json()`;
`res.ok` and a 404; showing "Loading…" then the result; `try`/`catch` around
it; `localStorage` to remember a value between visits.

### 22. Mini projects (3 series, ~20)

A tip calculator page, a to-do list, and a chai menu that loads from
`menu.json`. Each ends with a try-it card: make `index.html` and `main.js`,
open the page in a browser. As written: the 12-line finale left no room for
tip buttons, for crossing tasks off in the to-do finale (its body says to
paste part 5 in), or for a `res.ok` check in the menu finale (its body asks
for it); those ideas are parts of their own or are in topics 20–21.

### Waves

| Wave | Topics | Cards (approx.) |
|---|---|---|
| 6 | 17 Meet the page, 18 Find things, 19 Change the page | 70 + 14 facts |
| 7 | 20 Events, 21 fetch & JSON | 50 + 10 facts |
| 8 | 22 Mini projects | 20 + 4 facts |

Engine work (done before wave 6): jsdom in the checker (a dev dependency, so
CI installs it before the card checks), `actions` and `page`, the fetch
stand-in, console-style crashes, and in the app the page's files shown as
code, the actions line and "THE PAGE NOW".
