# SQL pack: content plan

The map for the SQL pack, pack #2 in the same app. The learner picks Python or
SQL on the pack picker; each pack keeps its own progress. The writers work from
this file, so change it here first.

**Status:** plan approved by Aayush (answers to the open questions: defaults kept).
All four waves are written: the whole beginner path, topics 1–12, and 57 facts. Stage 2 (STAGE2.md) is written too: waves 5–9, topics 13–21. Stage 3 (STAGE3.md) is written too: waves 10–14, topics 22–30. Stage 4 (STAGE4.md) is approved; wave 15, topics 31–32, is being written.
Convention from wave 1: a try-it card's code is self-contained (it
creates and fills a tiny table of its own), since a learner's database doesn't
have our dataset.

## Who it's for

Someone who has never used a database. They may know some Python, but the pack
never assumes it: every idea is explained from zero, one idea per card, plain
words, jargon explained the first time it shows up.

The goal: by the end of topic 12, they can answer real questions about real
tables (top scorers, totals per city, who never ordered), change data safely,
and design a small table of their own.

## The dataset: four tiny tables

Every card's query runs on these tables (`data/*.sql`). They're small on
purpose: a card shows the tables its query uses, above the code, so the reader
can work the answer out. The app only shows the columns the query names.

**students** (club is empty, NULL, for two students)

| id | name | city | marks | club |
|---|---|---|---|---|
| 1 | Riya | Pune | 82 | Music |
| 2 | Arjun | Delhi | 67 | NULL |
| 3 | Meera | Chennai | 91 | Coding |
| 4 | Kabir | Pune | 74 | Coding |
| 5 | Zoya | Mumbai | 58 | NULL |
| 6 | Dev | Delhi | 88 | Music |

**menu** (prices in rupees)

| id | item | category | price |
|---|---|---|---|
| 1 | Chai | Drink | 15 |
| 2 | Samosa | Snack | 20 |
| 3 | Vada Pav | Snack | 25 |
| 4 | Masala Dosa | Meal | 60 |
| 5 | Lassi | Drink | 40 |
| 6 | Gulab Jamun | Sweet | 30 |

**orders** (who ordered what; Arjun and Zoya ordered nothing, and nobody ordered Gulab Jamun, so LEFT JOIN cards have something to find)

| id | student_id | item_id | qty |
|---|---|---|---|
| 1 | 1 | 1 | 2 |
| 2 | 1 | 2 | 1 |
| 3 | 3 | 4 | 1 |
| 4 | 4 | 1 | 1 |
| 5 | 6 | 5 | 2 |
| 6 | 3 | 2 | 2 |
| 7 | 4 | 3 | 3 |

**matches** (the college cricket league: runs a team made batting against an opponent)

| id | team | opponent | runs |
|---|---|---|---|
| 1 | Tigers | Kings | 172 |
| 2 | Kings | Riders | 145 |
| 3 | Riders | Tigers | 188 |
| 4 | Tigers | Riders | 160 |
| 5 | Kings | Tigers | 201 |
| 6 | Riders | Kings | 133 |
| 7 | Tigers | Kings | 149 |

Built-in shapes: marks, prices and runs are all different, so ORDER BY has no
ties; cities and categories repeat, so GROUP BY has groups; Tigers play 3
innings and the others 2, so HAVING has something to filter. Whole numbers and
text only: decimals and dates print differently in each database.

Stage 2 adds a fifth table, **exams** (two test scores for four students, with
ties on purpose, for ranking): see `STAGE2.md`.

## How a SQL card works

- **What does this return?** A result is a small table. In the card JSON it's
  one text form everywhere: a header line, then one line per row, cells joined
  by ` | ` (`"name | marks\nMeera | 91\nDev | 88"`). NULL is written `NULL`.
  Predict options are tables in the same form (or `"Error"`).
- **Errors** name the kind of failure in words that fit every database:
  `unknown column`, `unknown table`, `syntax error`, `ambiguous column`,
  `NOT NULL constraint`, `UNIQUE constraint`, `FOREIGN KEY constraint`,
  `CHECK constraint`, `table already exists`, `wrong number of values`,
  `aggregate misuse`, `window misuse` (stage 2). The card says "The database refuses: unknown column."
- **`setup`** (rare): hidden SQL that changes the data first, e.g. one extra
  row. Such a card lists the tables it shows in `tables` (checked against the
  real data).
- **`quirk`**: one line on the card, shown as a heads-up, when PostgreSQL,
  MySQL and SQLite really differ ("MySQL ignores case here, so it finds both").

## How every card is checked ("never wrong")

`npm run cards` runs each card's SQL on a fresh in-memory copy of the dataset
with Python's built-in **sqlite3**, the reference: the card must state exactly
what it returns (or how it fails). Then the same SQL runs three more ways, and
all must agree with SQLite:

1. **SQLite comparing text ignoring case**, as MySQL does by default.
2. **DuckDB**, a strict database that behaves like PostgreSQL. It refuses a
   GROUP BY that names a column it can't pick (SQLite quietly picks one), divides
   7 / 2 as 3.5, reads "double quotes" as a column name, sorts NULLs last, and
   enforces types.
3. **DuckDB with every table's rows stored in reverse**, which catches a result
   that depends on how rows happen to be stored: LIMIT without ORDER BY, or ties
   in ORDER BY.

Plus rules: result columns need plain lower-case names (`COUNT(*) AS total`,
since each database names an unnamed one differently); decimals rounded to 2
places at most; grouped, joined or DISTINCT results of 2+ rows need ORDER BY;
without ORDER BY, no wrong option may be the right rows in another order;
SQLite-only syntax is refused (`||`, `/` on whole numbers, `IFNULL`,
`AUTOINCREMENT`, `LIMIT a, b`, double quotes, `==` and more). A `quirk` card
skips the cross-checks: it's about the difference.

Order cards: swapping any two neighbouring lines must not return the same
result. Bug cards: the broken SQL fails (or returns the wrong table), the fix
runs everywhere and returns something different.

## Writing style for SQL cards

Same as CLAUDE.md, plus:

- Keywords in capitals (`SELECT`, `FROM`), names in lower case (`students`,
  `marks`), text in single quotes (`'Pune'`). One clause per line, so code
  stays under 34 characters a line. End each query with `;` (except order cards,
  where the `;` would give away the last line).
- 1–5 lines of SQL, at most 7. Results of at most 8 rows; aim for 1–4 rows on
  predict cards so the options stay small.
- Pick the table that makes the idea obvious: students for WHERE and ORDER BY,
  menu for SUM and prices, orders for JOINs, matches for GROUP BY and HAVING.
- Explanations point at real rows: "Meera (91) and Dev (88) pass; Riya's 82
  doesn't."

## Card-type mix per topic

| Type | Share | Notes |
|---|---|---|
| predict (what does this return?) | ~35% | The main course. 3–4 table options, plus "Error" where a mistake fails |
| syntax (learn) | ~25% | One idea, the query and its result |
| quiz / true-false | ~15% | Concepts, and differences between databases that can't run on one (with a `quirk`) |
| bug (spot the bug) | ~12% | Misspelt columns, `=` vs `==` habits, missing commas, a WHERE that's missing |
| order (put it in order) | ~10% | Clause order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT |
| try-it | 1 per topic | Last card: "try it in a real database" (the `sqlite3` program on a computer, or any online SQL playground) |

One arcade "boss" card near the end of each topic (level 2). Facts every 5
cards, as in Python.

## Beginner path (topics 1–12)

Colours are names from `src/palette.json`; they're already in `pack.json`.

| # | Topic (id) | Colours | Cards |
|---|---|---|---|
| 1 | Meet SQL (`meet`) | peacock, haldi, gulabi | ~14 |
| 2 | SELECT (`select`) | cobalt, mint, haldi | ~22 |
| 3 | WHERE (`where`) | gulabi, neel, mint | ~28 |
| 4 | ORDER BY & LIMIT (`orderby`) | haldi, sindoor, peacock | ~22 |
| 5 | Counting & totals (`aggregates`) | neel, haldi, gulabi | ~24 |
| 6 | GROUP BY & HAVING (`groupby`) | mint, cobalt, sindoor | ~26 |
| 7 | NULL (`null`) | sindoor, gulabi, neel | ~20 |
| 8 | JOINs (`joins`) | peacock, cobalt, haldi | ~32 |
| 9 | INSERT, UPDATE, DELETE (`changing`) | gulabi, mint, cobalt | ~26 |
| 10 | CREATE TABLE (`create`) | neel, sindoor, haldi | ~24 |
| 11 | Subqueries (`subqueries`) | cobalt, gulabi, mint | ~22 |
| 12 | CASE & handy functions (`case`) | mint, haldi, sindoor | ~20 |

About **280 path cards plus ~56 facts ≈ 336 cards**.

### 1. Meet SQL (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A database keeps data in tables; each table holds one kind of thing | Thinking it's one giant spreadsheet |
| 2 | Rows are things, columns are details | Mixing the two up |
| 3 | A query is a question you ask in SQL; the answer is a new table | |
| 4 | A tour of the four tables: `SELECT * FROM students;` and friends | |
| 5 | `;` ends a query | |
| 6 | Capitals for keywords are a habit, not a rule (true/false) | |
| 7 | Each table has an `id` that's never repeated (a first look at keys) | |

### 2. SELECT (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `SELECT name FROM students;` | |
| 2 | Several columns, in the order you list them | |
| 3 | `SELECT *` for every column | Using `*` when you need two columns |
| 4 | Misspelt column → unknown column; misspelt table → unknown table | |
| 5 | **The missing comma:** `SELECT name city` returns names under the heading `city` | A silent bug, not an error (great predict card) |
| 6 | Maths in SELECT: `price * 2 AS two_plates` | |
| 7 | `AS` names a result column | Leaving computed columns unnamed |
| 8 | Text values in single quotes: `SELECT 'Chai' AS item;` | |
| 9 | SELECT never changes the table | Fear of breaking data |

### 3. WHERE (~28)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `WHERE` keeps only the rows that match | |
| 2 | One `=` compares (no `==`) | Python habits |
| 3 | Text needs quotes, numbers don't | `WHERE city = Pune` → unknown column |
| 4 | `<>` (and `!=`) for "not equal" | |
| 5 | `<`, `>`, `<=`, `>=` | `>` vs `>=` at the edge (82 > 82 is false) |
| 6 | `AND`: both must be true | |
| 7 | `OR`: either is enough | |
| 8 | AND before OR, and brackets to fix it (level 2) | `city = 'Pune' OR city = 'Delhi' AND marks > 80` |
| 9 | `NOT` | |
| 10 | `IN ('Pune', 'Delhi')` | A long chain of ORs |
| 11 | `BETWEEN 60 AND 80` includes both ends | |
| 12 | `LIKE 'M%'`, `'%a'`, `'_'` | |
| 13 | Upper/lower case in text (quirk cards: PostgreSQL is strict, MySQL isn't) | `'pune'` finds nothing in PostgreSQL |
| 14 | Clause order so far: SELECT, FROM, WHERE (order card) | |

### 4. ORDER BY & LIMIT (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `ORDER BY marks` sorts small to big | |
| 2 | `DESC` for big to small | |
| 3 | Text sorts A to Z | |
| 4 | Sort by two columns (city, then marks) | Expecting the second sort to win |
| 5 | Sort by a column you don't show | |
| 6 | `LIMIT 3`: the top 3 | |
| 7 | `OFFSET` (light) | |
| 8 | Without ORDER BY, rows come in no promised order (quiz) | Trusting LIMIT alone for "the top 3" |
| 9 | `DISTINCT city` | |
| 10 | Clause order: SELECT, FROM, WHERE, ORDER BY, LIMIT (order cards) | |

### 5. Counting & totals (~24)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `COUNT(*)` counts rows | |
| 2 | `SUM(price)`, `AVG(marks)`, `MIN`, `MAX` | |
| 3 | `ROUND(AVG(marks), 1)` | Long decimals |
| 4 | Aggregates with WHERE: count only the Pune students | |
| 5 | Several in one SELECT | |
| 6 | An aggregate squeezes many rows into one | Expecting one row per student |
| 7 | `MIN(name)` works on text too (alphabetical) | |
| 8 | `COUNT(DISTINCT city)` | |
| 9 | `WHERE COUNT(*) > 2` → aggregate misuse (sets up HAVING) | |
| 10 | `COUNT(club)` skips NULLs (a first taste of topic 7) | |

### 6. GROUP BY & HAVING (~26)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `GROUP BY city`: one row per city | |
| 2 | COUNT / SUM / AVG per group (students per city, runs per team) | |
| 3 | Group by category on the menu | |
| 4 | Every column you show must be grouped or counted (quirk: SQLite lets it slide, PostgreSQL and MySQL refuse) | `SELECT name, COUNT(*) ... GROUP BY city` |
| 5 | Sort groups: `ORDER BY total DESC` | |
| 6 | `HAVING COUNT(*) > 2` filters groups | |
| 7 | WHERE filters rows before grouping, HAVING filters groups after | Using WHERE for a count |
| 8 | WHERE and HAVING together | |
| 9 | Group by two columns (light) | |
| 10 | Full clause order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT (order cards) | |

### 7. NULL (~20)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | NULL means "unknown" or "missing": not 0, not empty text | |
| 2 | `WHERE club = NULL` finds nothing | The most common NULL bug |
| 3 | `IS NULL`, `IS NOT NULL` | |
| 4 | `COUNT(*)` vs `COUNT(club)` | |
| 5 | AVG and SUM skip NULLs | |
| 6 | Maths with NULL gives NULL | |
| 7 | `COALESCE(club, 'None')` | |
| 8 | NULLs form one group in GROUP BY | |
| 9 | Where NULLs sort (quirk: first in SQLite and MySQL, last in PostgreSQL) | |
| 10 | `NOT IN` with a NULL in the list finds nothing (level 3) | |

### 8. JOINs (~32)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Why orders store `student_id`, not a name (one fact in one place) | |
| 2 | Primary key and foreign key, in plain words | |
| 3 | `JOIN ... ON` puts matching rows side by side | |
| 4 | `students.name`: which table a column comes from | |
| 5 | Short names: `FROM students AS s` | |
| 6 | Ambiguous column: `id` is in both tables | |
| 7 | Three tables: who ordered which item | |
| 8 | JOIN + WHERE, JOIN + GROUP BY (each student's bill: `qty * price`) | |
| 9 | A JOIN drops rows with no match (Arjun and Zoya vanish) | |
| 10 | `LEFT JOIN` keeps them, with NULLs | |
| 11 | Who never ordered: LEFT JOIN + IS NULL | |
| 12 | A missing or wrong ON multiplies rows (6 × 7 = 42) | |
| 13 | RIGHT and FULL JOIN (light; quirk: MySQL has no FULL JOIN) | |

### 9. INSERT, UPDATE, DELETE (~26)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `INSERT INTO menu (id, item, category, price) VALUES (...)`, then SELECT to see it | |
| 2 | Several rows in one INSERT | |
| 3 | Columns you leave out become NULL | |
| 4 | NOT NULL and duplicate ids are refused | |
| 5 | Wrong number of values | |
| 6 | `UPDATE ... SET ... WHERE` | |
| 7 | **UPDATE without WHERE changes every row** | The classic disaster |
| 8 | `SET price = price + 5` | |
| 9 | `DELETE FROM ... WHERE` | |
| 10 | DELETE without WHERE empties the table | |
| 11 | Can't delete a student who has orders (foreign key) | |
| 12 | Run the SELECT first, then turn it into UPDATE or DELETE (habit card) | |

### 10. CREATE TABLE (~24)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `CREATE TABLE snacks (...)`: a name and its columns | |
| 2 | Types: `INTEGER`, `VARCHAR(30)` (quiz on `DATE`, `DECIMAL`) | |
| 3 | `PRIMARY KEY` | |
| 4 | `NOT NULL`, `UNIQUE`, `DEFAULT` | |
| 5 | `CHECK (price > 0)` | |
| 6 | `REFERENCES students (id)`: a foreign key | |
| 7 | Table already exists | |
| 8 | `DROP TABLE` (and why it's scary) | |
| 9 | `ALTER TABLE ... ADD COLUMN` | |
| 10 | Naming: lower case, underscores, one table per kind of thing | |
| 11 | VARCHAR(5) isn't enforced in SQLite (quirk) | |

### 11. Subqueries (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A query inside a query | |
| 2 | Above average: `WHERE marks > (SELECT AVG(marks) FROM students)` | Trying `WHERE marks > AVG(marks)` |
| 3 | `IN (SELECT student_id FROM orders)` | |
| 4 | `NOT IN` (who never ordered, again) | |
| 5 | `EXISTS` (light) | |
| 6 | A subquery in FROM needs a name (`AS t`) | |
| 7 | `=` with a subquery that returns two rows fails (quirk: SQLite quietly takes the first) | |

### 12. CASE & handy functions (~20)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `CASE WHEN marks >= 80 THEN 'A' ... END AS grade` | Forgetting `END` |
| 2 | ELSE, and what you get without it (NULL) | |
| 3 | `UPPER`, `LOWER`, `LENGTH` | |
| 4 | `CONCAT(name, ' from ', city)` (quirk card on `||`) | |
| 5 | `ROUND` and `COALESCE` recap | |
| 6 | CASE inside SUM: count passes and fails in one row (level 2) | |

## Waves

| Wave | Topics | Cards (approx.) |
|---|---|---|
| 1 | 1 Meet SQL, 2 SELECT, 3 WHERE, 4 ORDER BY & LIMIT | 86 + 17 facts |
| 2 | 5 Counting & totals, 6 GROUP BY & HAVING, 7 NULL | 70 + 14 facts |
| 3 | 8 JOINs, 9 INSERT, UPDATE, DELETE | 58 + 12 facts |
| 4 | 10 CREATE TABLE, 11 Subqueries, 12 CASE & functions | 66 + 13 facts |

Each wave, as in the Python pack: one writer subagent per topic, each editing
only its own card file (`cards/NN-topic.json`, ids `sql-<topic>-NNN`); every
card reviewed; one commit per topic; push; the APK link. Writers check their
own pack quickly with `python3 scripts/verify_cards.py --pack sql`.

## Facts (sprinkled every 5 cards)

**SQL's story** (zine mood), only well-documented facts:

- 1970: Edgar F. Codd at IBM publishes the relational model: data as tables.
- Codd wins the 1981 Turing Award.
- 1974: Donald Chamberlin and Raymond Boyce at IBM design SEQUEL. It became SQL
  because "SEQUEL" was another company's trademark. Say it "S-Q-L" or "sequel".
- 1979: Oracle ships the first commercial SQL database, ahead of IBM.
- 1986: SQL becomes an ANSI standard (ISO in 1987).
- PostgreSQL grew out of Michael Stonebraker's Postgres project at Berkeley;
  he won the 2014 Turing Award.
- MySQL is named after co-founder Monty Widenius's daughter My; MariaDB after
  his younger daughter Maria.
- 2000: D. Richard Hipp writes SQLite, and gives it to the public domain.
- Jim Gray's work on transactions (all-or-nothing changes) won the 1998 Turing Award.
- The mascots: MySQL's dolphin Sakila, PostgreSQL's elephant Slonik.
- "Little Bobby Tables" (xkcd 327, 2007): the joke that taught a generation about SQL injection.

**Databases in the wild:**

- SQLite is inside every Android phone and iPhone; its makers estimate over a
  trillion SQLite databases in use.
- Web browsers keep your history in SQLite files.
- Spreadsheets stop at 1,048,576 rows (Excel); databases handle billions.
- SQL is one of the most used languages in Stack Overflow's developer surveys, year after year.
- Who writes SQL every day: data analysts, backend developers, product managers.

## Stage 2

Planned in `STAGE2.md` beside this file: topics 13–21 (combining results,
more joins, WITH and views, window functions, text and numbers, table
design, transactions and indexes, projects), in waves 5–9.

## Stage 3

Drafted in `STAGE3.md` beside this file: topics 22–30 (reports that pivot,
dates, moving windows, streaks, trees and recursive queries, changing data in
bulk, SQL's sharp corners, how a query runs, projects), in waves 10–14.

## Stage 4

Planned in `STAGE4.md` beside this file: topics 31–38 (totals and
subtotals, percentiles and medians, many-to-many in practice, two topics of
interview classics, how analytics databases are shaped, reading and tidying
SQL, and projects), with three new tables (`courses`, `enrolments`, `pay`).

## Open questions for Aayush

1. Is the dataset right (four tables, Indian names and food, a college setting)?
2. Pack tagline: "Ask a database questions, and get answers back". Keep or change?
3. The Python pack has no tagline yet, so its poster shows only its name. Shall
   the Python chat add one to `content/packs/python/pack.json` (I didn't touch it)?
