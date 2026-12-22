# SQL pack: stage 2, asking harder questions

The map for topics 13–21. The reader has finished the beginner path (topics
1–12): they can SELECT, filter, sort, count and group, handle NULL, JOIN
tables, change data, make tables, nest a query and use CASE. Stage 2 teaches
the SQL people use at work every day: **combining** results, **ranking** and
**running totals** with window functions, writing long queries **step by
step**, and building databases that stay **correct** (good design,
transactions) and **fast** (indexes). It ends with mini projects. The
writers work from this file, so change it here first.

**Status:** approved (open questions answered with the defaults below). Stage 2 is written: waves 5–9, topics 13–21 (225 cards, the four project series included) and 40 facts, 620 cards in the pack. Only the stage cover's picture is still to come (prompt in `art/BRIEF.md`).

## What stays the same

- One idea per card, plain words, jargon explained the first time.
- About 2/3 active cards (predict, quiz, true/false, spot the bug, put in
  order), 1/3 teaching cards. One arcade boss per topic, a try-it card last
  (self-contained: it makes its own little table).
- Facts every 5 cards; code up to 7 lines of 34 characters (try-it cards
  and series finales up to 12).
- Standard SQL only, checked in SQLite and cross-checked in DuckDB; real
  differences between PostgreSQL, MySQL and SQLite get a `quirk`.
- **Review built in.** Stage 2 cards reuse beginner ideas on purpose: JOINs
  inside window queries, GROUP BY inside WITH, CASE in the projects.

## What's new

- **Levels.** Stage 2 cards are level 2; the harder ones, and each boss,
  level 3.
- **A fifth table, `exams`** (wave 5). Window functions need ties and several
  rows per student, which the first four tables avoid on purpose. Adding a
  table changes no earlier card (none names it).

  **exams** (two tests; Kabir and Zoya missed both, so LEFT JOIN still has
  someone to find)

  | id | student_id | subject | score |
  |---|---|---|---|
  | 1 | 1 | Maths | 78 |
  | 2 | 2 | Maths | 70 |
  | 3 | 3 | Maths | 92 |
  | 4 | 6 | Maths | 92 |
  | 5 | 1 | Science | 88 |
  | 6 | 2 | Science | 81 |
  | 7 | 3 | Science | 81 |
  | 8 | 6 | Science | 75 |

  Built-in shapes: a tie at the top of Maths (Meera and Dev, 92) and in the
  middle of Science (Arjun and Meera, 81), so RANK, DENSE_RANK and
  ROW_NUMBER all differ. Totals are all different (Riya 166, Arjun 151,
  Meera 173, Dev 167), so a "top student" has one answer. The column is
  `score`, not `marks`, so it's never mixed up with `students.marks`.
  8 rows: the most a card shows. `student_id` points at students, so a
  student with exam rows can't be deleted; Kabir and Zoya were left out so
  the stage 1 cards that delete them still work (one card that deleted
  Arjun now deletes Zoya).
- **A stage cover** (wave 5, if Aayush wants one): a `cover` card opening
  topic 13, drawn with Codex from a brief in `art/BRIEF.md`, as in the Python
  pack.
- **Checker work**, each in the wave that first needs it:
  - Results of UNION, INTERSECT and EXCEPT, and of window queries, need
    `ORDER BY` when they have 2+ rows (wave 5–6; the reversed-rows
    cross-check already catches most of these, the rule makes the message
    clear).
  - A new error kind, `window misuse` (a window function in WHERE), wave 6.
  - Division (wave 7): `/` is refused today, since `7 / 2` is 3 in
    PostgreSQL and SQLite but 3.5 in MySQL. It will be allowed when one side
    is a decimal number (`marks * 1.0 / 2`, `100.0 * passed / total`), which
    gives the same answer everywhere; plain `7 / 2` only on a quirk card.
  - `ON DELETE CASCADE` (wave 8): DuckDB doesn't support it, though
    PostgreSQL, MySQL and SQLite do. Cards using it skip the DuckDB
    cross-check with a stated reason (the SQLite check still runs).
  - Series in a SQL pack (wave 9): the Python pack's series fields
    (`series`, `added`) checked for SQL code too.

## The waves

| Wave | Topics | Cards (approx.) | Checker / app work |
|---|---|---|---|
| 5 | 13 Combining results, 14 More joins | 42 | The `exams` table, the cover card, ORDER BY rule for UNION and friends |
| 6 | 15 Step by step: WITH and views, 16 Ranking with window functions | 48 | `window misuse` error, ORDER BY rule for windows |
| 7 | 17 Running totals and neighbours, 18 Text, numbers and safety | 44 | Division with a decimal |
| 8 | 19 Designing tables, 20 Transactions and indexes | 46 | `ON DELETE CASCADE` |
| 9 | 21 Stage 2 projects (series) | 30 | Series checks for SQL |

That's about 210 path cards plus about 40 facts, so the pack grows from 355
to about **605 cards**. After each wave: a new build, a few days of use, then
adjust the next wave.

---

## 13. Combining results (~20 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `UNION`: stack two results into one list (cities and categories, two clubs' members) | |
| 2 | UNION removes repeats; `UNION ALL` keeps them (and is faster) | Expecting UNION to keep every row |
| 3 | Both halves need the same number of columns, in matching kinds | 2 columns on top, 1 below → error |
| 4 | Column names come from the first half | Naming the column in the second half |
| 5 | One ORDER BY, at the very end, sorts the whole thing | ORDER BY inside the first half |
| 6 | `INTERSECT`: in both lists (ordered something *and* lives in Pune) | |
| 7 | `EXCEPT`: in the first list but not the second (who never ordered, a third way) | |
| 8 | UNION vs JOIN: stacking rows vs gluing columns | |
| 9 | A label column to tell the halves apart: `'student' AS kind` | |

Try it: two small class lists, UNION them. Boss: an EXCEPT, then a UNION
ALL, then count.

## 14. More joins (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Joining with `exams`: names beside scores (review) | |
| 2 | A self join: a table joined to itself (students in the same city) | Pairs listed twice, and a student paired with herself: `a.id < b.id` |
| 3 | Join on two conditions (`ON ... AND ...`) | |
| 4 | **LEFT JOIN with a filter: in ON or in WHERE?** A WHERE on the right table quietly turns it back into a plain JOIN (level 3) | The classic LEFT JOIN bug |
| 5 | Many-to-many: students and dishes, through orders (review, named) | |
| 6 | `CROSS JOIN` on purpose: every dish in every size (a tiny sizes table) | |
| 7 | Joining a table to a grouped result (each student's score beside the subject average) | |
| 8 | Four tables in one query (light) | |

Try it: kids, toys and a link table. Boss: a LEFT JOIN with the filter in
the wrong place.

## 15. Step by step: WITH and views (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `WITH totals AS (...)`: name a step, then use it like a table | |
| 2 | WITH vs a subquery in FROM: same answer, easier to read | |
| 3 | Two steps in one WITH, the second using the first | A comma between them, not a second WITH |
| 4 | A WITH lasts for one query only | Using it in the next statement → unknown table |
| 5 | `CREATE VIEW toppers AS SELECT ...`: a saved query that acts like a table | |
| 6 | A view shows live data: change the table, the view changes too | Thinking a view is a copy |
| 7 | `DROP VIEW`; a view doesn't store rows | |
| 8 | `WITH RECURSIVE` (light, level 3): count 1 to 5, a step at a time | No stop condition (shown as a quiz, never run) |

Try it: a WITH that totals a small bill table, then filters. Boss: two WITH
steps and a JOIN.

## 16. Ranking with window functions (~26 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `OVER ()`: an aggregate beside every row, without squeezing rows (class average next to each mark) | |
| 2 | GROUP BY squeezes, a window keeps every row | |
| 3 | `ROW_NUMBER() OVER (ORDER BY score DESC)`: 1, 2, 3, 4 | |
| 4 | Ties: `RANK` (1, 1, 3) and `DENSE_RANK` (1, 1, 2) | Expecting ROW_NUMBER to share a number |
| 5 | `PARTITION BY subject`: numbering starts again in each group | |
| 6 | The ORDER BY inside OVER sorts for numbering; the result needs its own ORDER BY | |
| 7 | A window function can't go in WHERE (refused) | `WHERE ROW_NUMBER() ... = 1` |
| 8 | **Top one per group**: ROW_NUMBER in a WITH, then `WHERE rn = 1` (level 3) | |
| 9 | `COUNT(*) OVER (PARTITION BY city)`: how many share my city | |
| 10 | Window functions came in SQL:2003; MySQL got them in 8.0 (already told as fact sql-history-032: link to it, don't repeat it) | |

Try it: rank a small scoreboard. Boss: RANK vs DENSE_RANK vs ROW_NUMBER on
the Maths scores, side by side.

## 17. Running totals and neighbours (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `SUM(runs) OVER (ORDER BY id)`: a running total, innings by innings | |
| 2 | Per team: `PARTITION BY team ORDER BY id` (Tigers: 172, 332, 481) | |
| 3 | `AVG(...) OVER (PARTITION BY ...)`: each row beside its group's average | |
| 4 | Above your subject's average? A window in a WITH, then WHERE | |
| 5 | `LAG(runs)`: the previous row's value (NULL for the first) | |
| 6 | `LEAD`: the next row's value | |
| 7 | Change since last time: `runs - LAG(runs) OVER (...)` | |
| 8 | Ties in a running total's ORDER BY (light: sort by something unique) | |

Try it: daily steps, with a running total. Boss: LAG per team, then which
innings improved.

## 18. Text, numbers and safety (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `SUBSTRING(name, 1, 3)`, `TRIM`, `REPLACE` | |
| 2 | An apostrophe in text: `'D''Souza'` (two quotes make one) | `'D'Souza'` → syntax error |
| 3 | **SQL injection** in plain words: text typed into a form becoming part of a query (Little Bobby Tables, revisited) | Building queries by gluing in what users typed |
| 4 | The fix is parameters (`WHERE name = ?`): the app sends the text separately (quiz and true/false; the checker can't run an app) | |
| 5 | Division: `7 / 2` differs between databases (quirk); `7 * 1.0 / 2` gives 3.5 everywhere | |
| 6 | Percentages: `ROUND(100.0 * passed / total, 1)` | Integer division giving 0 |
| 7 | `CAST(... AS INTEGER)` (light) | |
| 8 | Dates written as text in `YYYY-MM-DD` sort and compare correctly | `DD-MM-YYYY` text sorts wrongly |
| 9 | Date types and date functions differ in every database (quiz with a quirk) | |

Try it: tidy a messy list of names with TRIM and UPPER. Boss: an apostrophe,
a percentage and a ROUND in one query.

## 19. Designing tables (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | One fact in one place (review of topic 8, with the update-anomaly story) | Copying a city into every order |
| 2 | One-to-many: a student has many orders; the "many" side holds the key | Putting a list of order ids in one cell |
| 3 | Many-to-many needs a link table (orders links students and menu) | |
| 4 | One value per cell ("first normal form", in plain words) | `'Chai, Samosa'` in one cell |
| 5 | Choosing a primary key: a plain id vs something real (a roll number) | Names as keys: two Riyas |
| 6 | A key made of two columns: `PRIMARY KEY (student_id, subject)` | |
| 7 | `ON DELETE CASCADE`: delete a student, their orders go too (and why it's scary) | |
| 8 | Reading a design: spot the table that should be two | |

Mostly quiz, true/false and CREATE TABLE cards. Try it: design a tiny
library (books, members, loans). Boss: a bad design, which change fixes it?

## 20. Transactions and indexes (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `BEGIN` ... `COMMIT`: changes that belong together | |
| 2 | `ROLLBACK`: undo everything since BEGIN (the UPDATE-without-WHERE rescue) | Thinking ROLLBACK works after COMMIT |
| 3 | All or nothing: a canteen transfer that fails halfway changes nothing (ACID, review) | |
| 4 | Without BEGIN, each statement saves at once | |
| 5 | An index is like a book's index: find rows without reading every page | |
| 6 | `CREATE INDEX idx_city ON students (city)`: same results, found faster | Expecting different results |
| 7 | A `UNIQUE` index refuses repeats (and duplicate data stops it being made) | |
| 8 | Indexes cost: space, and slower INSERT/UPDATE; index what you search by | Indexing every column |
| 9 | Primary keys get an index automatically | |
| 10 | `EXPLAIN` shows the plan; each database words it differently (quiz with a quirk) | |

Speed can't be shown on a card (times change from run to run), so the index
cards teach the idea with quizzes and "same result" syntax cards. Try it:
BEGIN, a mistake, ROLLBACK. Boss: which statements survive a ROLLBACK?

## 21. Stage 2 projects (~30 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | Exam result sheet | exams: totals, ranks with RANK, grades with CASE, who missed the tests |
| 2 | Canteen bill report | JOINs, `qty * price`, a WITH per student, the best customer |
| 3 | League table | matches: innings, total, average, best, rank, running totals (arcade) |
| 4 | Data health check | finding NULLs, unmatched rows and repeats, then one UNION report |

Each part's query stands alone and adds one step (marked as new lines, as in
the Python pack's series); the finale is the whole query, as a try-it card that
makes its own small table (a learner's database doesn't have the dataset).

---

## Facts for stage 2

About 40 more, history and world as before, only well-documented ones.
Leads that fit this stage: window functions in SQL:2003 and their arrival in
MySQL 8.0 (2018); the B-tree (Bayer and McCreight, 1970), the shape behind
most indexes; recursive queries in SQL:1999; famous outages from a missing
WHERE or a dropped table, where the company wrote it up; spreadsheets'
VLOOKUP as a one-column JOIN; how real apps send parameters.

Told in wave 5 (don't repeat): window functions' arrival (history-032), the
B-tree (030), set maths behind UNION (031), the ER diagram (033), SQLite's
bundled transactions (world-029), GitLab's 2017 deleted database (030),
VLOOKUP (031), `sqlite_schema` (032).

Told in wave 6: WITH RECURSIVE in SQL:1999 (history-034), views for hiding
columns in System R (035), Codd's view-updating rule (036), FETCH FIRST vs
LIMIT/TOP (037), the shared Tokyo high-jump gold as RANK (world-033), league
tables as ORDER BY with tie-breakers (034), greatest-n-per-group (035),
SQLite's Sudoku query (036).

Told in wave 7: ISO 8601 dates (history-038), Y2K (039), the Vancouver
index cut instead of rounded (040), VisiCalc (041), Python's sqlite3 manual
on placeholders (world-037), OWASP's top web risk (038), money in paise
(039), genes renamed because of Excel dates (040).

Told in wave 8: the write-ahead log and ARIES (history-042), the medieval
Bible concordance as an index (043), the shared Social Security number and
surrogate keys (044), the two generals problem (045), the RBI's failed-ATM
rule (world-041), Atlassian's 2022 deletion outage (042), ISBN-10 to ISBN-13
(043), MyISAM ignoring foreign keys (044).

Told in wave 9: Babbage's "wrong figures" (history-046), Hollerith's punched
cards for the 1890 census (047), Wisden since 1864 (048), the Mars Climate
Orbiter's mixed units (049), England's COVID cases lost to the XLS row limit
(world-045), dbt's data tests (046), umpires and scorers agreeing the totals
(047), the Reinhart–Rogoff spreadsheet's missing rows (048).

## Not in stage 2

Stored procedures, triggers, user accounts and permissions (GRANT), JSON
columns, full-text search, and anything only one database has. They may come
in a later stage, or in a separate pack.

## Decided

- **The `exams` table:** yes, with Riya, Arjun, Meera and Dev as the
  exam-takers (see above).
- **Stage cover:** the Codex prompt is in `art/BRIEF.md`. The cover card
  goes in once the picture exists (the checker needs the file).
- **Scope:** as planned.
- **Timing:** wave 5 started straight away.
