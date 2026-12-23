# DSA pack: content plan

The map for the DSA pack (data structures and algorithms, in Python), pack #3
in the same app, beside Python and SQL. The writers work from this file, so
change it here first.

**Status:** plan and the `trace` card approved by Aayush (open questions: defaults kept, 5 waves, picker name "DSA"). All 8 waves are written: topics 1–28, 695 path cards (72 of them trace cards; 53 in nine series, eight in topic 17 and the LRU cache in topic 28) and 130 facts, 825 cards, plus the mock round and the mistakes round. Waves 6 (topics 18–21), 7 (topics 22–24 and the mock round) and 8 (topics 25–28 and the mistakes round) were approved by Aayush and written.

## Who it's for

Students getting ready for placements and coding interviews who have finished
the Python pack. They can write loops, functions, dictionaries, classes and a
little recursion, and they've met Big O, linear and binary search and bubble
sort once (Python topics 22–23). They have not met stacks, linked lists,
trees, graphs, heaps or dynamic programming.

The goal: by the end they can look at a problem, name the pattern (two
pointers, hashing, BFS, a heap, DP), say how fast their answer is in Big O,
and write the classic interview problems from memory.

Plain words still rule. Every DSA word (array, pointer, node, edge, O(n log n),
memo) is explained the first time it shows up. One idea per card.

## The pack

- `pack.json`: id `dsa`, name **DSA**, `language`: **Python** (so errors read
  "Python stops with an IndexError" and tracebacks are labelled "PYTHON
  SAYS"; the field is new, added when merging the Python branch), `runner`:
  `python`, `idPrefix`: `dsa-`.
- Tagline: "Crack coding interviews, one card at a time" (≤ 10 words).
- Picker colours: **neel, mint, haldi**.
- Sprinkle topics: `history` ("Algorithm stories", zine mood) and `world`
  ("Algorithms in the wild"), one fact every 5 path cards.
- Levels: 1 for the first ideas of a topic, 2 for most cards, 3 for
  interview-hard cards and each boss.
- Moods: each topic's boss card is arcade. History facts are zine. About 1
  card in 8 wears a mood, as in the other packs.

## How a DSA card is checked

Cards are Python, so `scripts/verify_cards.py` already runs them all: printed
output, crashes, tracebacks, bug fixes, put-in-order swaps, true/false
proofs. On top of that:

- **Speed claims are proved by counting, never by timing.** A card that says
  "O(n²)" either is a quiz (no code to run), or shows a step counter: add 1
  inside the loop, run it for n and 2n, and print both counts, so the reader
  sees the work grow 4× when the input doubles (2× for O(n), +1 for O(log n)).
  True/false cards about speed get a `proof` that prints `True` from such a
  comparison (`print(steps(200) == 4 * steps(100))`).
- **New checker rule:** code that imports `time` or `timeit` is refused in
  every pack (the Python pack has none today), because a timing changes from
  run to run and from phone to phone.
- **Sets and dictionaries:** print `sorted(...)` or a length, never a raw set
  (the checker already re-runs code with sets 12 times).
- **Long algorithms.** Code stays at 7 lines of about 34 characters (try-it
  cards 12). Merge sort or Dijkstra don't fit, so a card can (a) keep a helper
  in a little module, `files: {"sorts.py": ...}`, which the app shows as a
  labelled code block and the checker imports (already built); (b) show one
  piece of the algorithm per card, as a series does; or (c) end the topic
  with a 12-line try-it card holding the whole thing.
- **Put-in-order cards suit algorithms**: where the base case goes, the
  two-pointer loop, BFS's pop-then-push, swap-then-recurse. The checker's
  neighbour-swap rule makes sure only one order works, so each order card
  must print something that changes when two lines swap (a step counter or
  the visit order usually does it).

## A new card type: `trace` (approved)

Interviewers ask you to "dry-run" your code: write a table of the variables
after each pass of the loop. A trace card is that table with one cell
missing.

```json
{
  "id": "dsa-arrays-014",
  "type": "trace",
  "topic": "arrays",
  "level": 2,
  "hook": "Two pointers walk inwards. What is right on the third row?",
  "code": "nums = [2, 3, 4, 6, 9]\nleft, right = 0, 4\nwhile nums[left] + nums[right] != 10:\n    if nums[left] + nums[right] < 10:\n        left += 1\n    else:\n        right -= 1",
  "watch": ["left", "right"],
  "rows": [["0", "4"], ["0", "3"], ["1", "3"], ["2", "3"]],
  "blank": [2, 1],
  "options": ["2", "3", "4", "1"],
  "answer": "3",
  "explanation": "2 + 6 is 8, too small, so left steps right; right stays at 3."
}
```

- **What it shows:** the code, then a small table: one column per `watch`
  variable, one row per pass of the first loop (the first row is the values
  just before the loop starts). One cell shows a "?" sticker; you pick its
  value from the options, and the cell fills in. Up to 6 rows and 4 columns,
  so it fits a phone.
- **How it's checked:** the checker runs the code with Python's tracing hook
  (`sys.settrace`) and records the watched variables (as Python would print
  them) just before the first loop starts and at the end of each pass. That
  recording must equal `rows` exactly, `rows[blank]` must equal `answer`,
  and the answer must be one of the options. The rows are never typed by hand
  without being checked.
- **App work:** a `TraceTable` component in the card's skin (home, arcade and
  zine), a "FILL THE TABLE" label, and the same answer flow as predict cards.
  Engine, checker, types and tests in the usual places; no Python on the
  phone.
- **Why a new type:** a predict card can only ask about the end result. Most
  interview mistakes happen mid-loop (a pointer moved one step too far, a
  queue popped in the wrong order), and a trace card puts the finger exactly
  there. It also works for BFS (the queue after each step), insertion sort
  (the list after each pass) and DP (the table filling up).

About 2 trace cards per topic, so about 35 in the pack. If you'd rather not,
those slots become predict cards and the plan doesn't change otherwise.

## Mix per topic

About 2/3 active cards (predict, quiz, true/false, spot the bug, put in order,
trace) and 1/3 syntax cards that teach. One arcade boss near the end and a
try-it card last ("now write it yourself in a real file"). Each topic reuses
earlier ones on purpose: hashing inside two-sum, a deque inside BFS, recursion
inside trees.

Type mix legend: S syntax, P predict, Q quiz, TF true/false, B bug, O order,
T trace.

## The waves

One writer subagent per topic, each editing only its own card file; I review
every card, then commit per topic and push.

| Wave | Topics | Path cards | Engine work |
|---|---|---|---|
| 1 | 1 Big O, 2 Arrays & two pointers, 3 Strings, 4 Hashing | 108 | The pack itself, the timing rule, the trace type (if approved) |
| 2 | 5 Stacks, 6 Queues, 7 Linked lists, 8 Recursion review | 88 | |
| 3 | 9 Sorting, 10 Binary search, 11 Trees & BST, 12 BFS / DFS | 118 | |
| 4 | 13 Heaps, 14 Greedy, 15 DP basics, 16 Graphs | 100 | |
| 5 | 17 Classic interview problems (8 series) | 48 | |

That's about **462 path cards and 92 facts, about 554 cards**. After each wave:
a new build, a few days of use, then adjust the next wave.

---

## 1. Why DSA, and Big O by counting steps (28 cards)

Colours: **neel, mint, haldi**. Mix: S 9, P 7, Q 5, TF 4, O 2, T 1.

- Why interviews ask DSA: the same problem, a slow way and a fast way
- A data structure is how you keep data; an algorithm is the steps you run on it
- Counting steps with a counter (review of Python topic 23)
- The doubling test: run for n and 2n, compare the counts (2× → O(n), 4× → O(n²), +1 → O(log n), same → O(1))
- Drop the constants: 3n + 5 steps is still O(n)
- Keep the biggest term: n² + n is O(n²)
- Two loops one after another add (O(n)); one inside the other multiply (O(n²))
- A loop that halves is O(log n); 1,000,000 items → about 20 halvings
- O(n log n), the speed of good sorting
- Best, worst and average case (linear search finds it first, or last)
- Space: how much extra memory; a new list of n items is O(n) space
- What Python's own operations cost: `list[i]` O(1), `x in list` O(n), `append` O(1), `insert(0, x)` O(n)

Mistakes it targets: thinking O(2n) is faster than O(n) in Big O terms;
adding nested loops instead of multiplying; trusting one timing.
Boss: four snippets with step counters, which one is O(n²)?
Try it: write a step counter for your own loop and double its input.

Fact ideas: Paul Bachmann introduced the O notation in 1894, for maths, long
before computers; Donald Knuth's 1976 paper "Big Omicron and Big Omega and Big
Theta" brought Ω and Θ to computing; the travelling salesman problem and why
nobody knows a fast answer (P vs NP is one of the Clay Institute's $1 million
Millennium Prize problems).

## 2. Arrays and two pointers (28 cards)

Colours: **cobalt, haldi, gulabi**. Mix: S 8, P 7, Q 3, TF 2, B 3, O 2, T 3.

- An array is items side by side in memory; a Python list is one, so `list[i]` is instant
- Why `insert(0, x)` and `pop(0)` are slow: everything shifts
- Prefix sums: add as you go, then any range total is one subtraction
- Two pointers from both ends on a sorted list (pair that sums to a target)
- Reverse a list in place with two pointers
- Two pointers moving the same way: slow and fast (remove duplicates from a sorted list)
- Sliding window: a fixed-size window slides along (best 3-over total in cricket)
- Sliding window that grows and shrinks (shortest stretch with sum ≥ target)
- Kadane's idea: the best run of consecutive overs (max subarray), level 3
- 2D lists: a grid, `grid[row][col]`, and the `[[0] * 3] * 3` trap

Mistakes: `while left <= right` vs `<` (off by one); moving the wrong
pointer; the shared-row grid.
Boss: trace a sliding window over 6 overs.
Try it: move all zeros to the end of a list, in place.

Fact ideas: Python lists over-allocate so `append` is usually instant
(amortised O(1)); arrays start at 0 because the index is an offset from the
start (Dijkstra's 1982 note "Why numbering should start at zero"); Kadane
found his O(n) max-subarray answer in about a minute at a 1977 seminar, as
told by Jon Bentley in *Programming Pearls*.

## 3. Strings (24 cards)

Colours: **gulabi, peacock, mint**. Mix: S 7, P 6, Q 3, TF 3, B 2, O 1, T 2.

- Strings can't change, so `s += c` in a loop builds a new string each time; `"".join(parts)` is the fast way
- Palindrome check with two pointers (and with `s[::-1]`)
- Counting letters: a dictionary of counts, then `collections.Counter`
- Anagram check: sorted letters, or equal counts
- `ord()` and `chr()`: letters are numbers underneath (Caesar shift)
- Longest run of the same letter (one pass)
- Longest substring without repeats: a sliding window on text, level 3
- Reverse the words of a sentence
- Is one string a rotation of another (`b in a + a`)

Mistakes: forgetting that case and spaces matter (`"Listen"` vs
`"silent"`); slicing past the end (no error, just shorter).
Boss: longest substring without repeats, trace the window.
Try it: check whether a sentence is a palindrome, ignoring spaces.

Fact ideas: Unicode and why `len("नमस्ते")` is 6, not 3 (letters vs code
points); the Rabin–Karp string search (1987) uses hashing to find text fast;
Python strings cache small ones, so the same short text can be one object.

## 4. Hashing: dicts and sets (28 cards)

Colours: **mint, sindoor, neel**. Mix: S 8, P 7, Q 4, TF 3, B 2, O 1, T 3.

- A hash turns a key into a number that says where to look, so lookup is O(1) on average
- `hash("chai")` changes between runs (print `hash(5)` only: small ints are steady); why keys must not change (lists can't be keys)
- Sets for "have I seen this?" (first repeated roll number)
- Dicts for counting (most common score)
- Dicts for "where did I see it?" (value → index): the heart of two-sum
- Grouping: anagrams grouped under their sorted letters
- `defaultdict` and `Counter` (light)
- Set maths for interview questions: common friends `&`, all students `|`
- Collisions in plain words, and why the worst case is O(n)
- When a sorted list beats a set (you need order)

Mistakes: `x in list` inside a loop (accidental O(n²)); printing a raw
set; mutating a dict while looping over it (RuntimeError).
Boss: two-sum with a dict, count how many lookups it makes.
Try it: find the first non-repeating letter in a word.

Fact ideas: Hans Peter Luhn described hashing in an IBM memo in 1953;
Python dicts keep insertion order (CPython 3.6, guaranteed from 3.7), thanks
to Raymond Hettinger's compact dict; Python randomises string hashes (since
3.3) to stop "hash flooding" attacks shown in 2011.

## 5. Stacks (22 cards)

Colours: **haldi, neel, sindoor**. Mix: S 6, P 6, Q 3, TF 2, B 2, O 2, T 1.

- A stack: last in, first out, like a pile of plates; a list's `append` and `pop`
- `pop()` from an empty list → IndexError; peek with `stack[-1]`
- Undo and the browser's back button
- Valid brackets: push openers, pop on closers
- Reverse with a stack
- The call stack: recursion is a stack in disguise (review)
- Monotonic stack: next greater score for each match, level 3
- Evaluate reverse Polish notation (`3 4 + 2 *`)

Mistakes: checking `stack[-1]` without checking it's empty; leftover
openers mean not balanced.
Boss: trace the stack through `{[()]}`.
Try it: an undo button for a text editor (a list of moves).

Fact ideas: Friedrich Bauer and Klaus Samelson patented the stack idea in
1957 (the "Kellerprinzip", cellar principle); reverse Polish notation and the
HP calculators that used it; Alan Turing's 1945 ACE design already kept
return addresses in a pile ("bury" and "unbury").

## 6. Queues: deque (18 cards)

Colours: **peacock, gulabi, haldi**. Mix: S 6, P 4, Q 3, TF 2, O 1, T 2.

- A queue: first in, first out, like the chai counter line
- Why `list.pop(0)` is slow (everything shifts; counter proof)
- `collections.deque`: `append`, `popleft`, both O(1)
- `appendleft`, and a deque as a stack and a queue at once
- `deque(maxlen=3)`: the last three overs
- A printer queue / ticket counter simulation
- The queue that BFS will use (set-up for topic 12)

Mistakes: `deque.pop()` takes from the right, not the left;
`deque[0]` peeks the front.
Boss: trace a ticket queue with arrivals and serves.
Try it: a hot potato game with `rotate`.

Fact ideas: Agner Krarup Erlang founded queueing theory in 1909 studying
Copenhagen's telephone exchange; "deque" is said "deck"; Python's `queue`
module is for threads, `collections.deque` is the everyday one.

## 7. Linked lists, with classes (28 cards)

Colours: **sindoor, cobalt, mint**. Mix: S 9, P 7, Q 3, TF 2, B 3, O 2, T 2.

- A node: a value and a `next`; `class Node` with `__init__` (review of classes)
- Linking three nodes by hand, walking with `while node:`
- Printing a list as `1 -> 2 -> 3`
- Add at the front: O(1); add at the end: O(n) without a tail
- Delete a node by skipping it
- Length, search and sum by walking
- Reverse a linked list: `prev`, `curr`, `nxt` (order card and trace card)
- Fast and slow pointers: the middle node
- Cycle detection (Floyd's tortoise and hare), level 3
- Merge two sorted linked lists (set-up for topic 17)
- Linked list vs Python list: when each wins

Mistakes: losing the rest of the list by overwriting `next` too early;
`node.next.next` on the last node (AttributeError on None); walking with
`head` and losing the start.
Boss: reverse a 4-node list, trace prev/curr each step.
Try it: a linked list class with `push` and `__str__`.

Fact ideas: Allen Newell, Cliff Shaw and Herbert Simon invented linked lists
for their 1956 IPL language; Lisp (1958) is built on them, and `car`/`cdr`
are named after IBM 704 hardware; Floyd's cycle-finding algorithm is named
after Robert Floyd, though Knuth credits it to him without a paper.

## 8. Recursion review (20 cards)

Colours: **gulabi, haldi, cobalt**. Mix: S 5, P 6, Q 2, TF 2, B 2, O 2, T 1.

Shorter, because Python topic 22 taught recursion; this topic is the interview
version.

- The recipe: base case, smaller problem, trust the call
- Recursion on lists with indexes instead of slices (slices copy: O(n) each)
- Power of a number by halving (`x ** n` in O(log n))
- All subsets of a list: include it or not (2ⁿ results, count them)
- All orders of three letters (permutations), level 3
- Why naive Fibonacci is slow: count the calls for n = 10, 20 (set-up for DP)
- Recursion depth: `sys.getrecursionlimit()` is 1000

Mistakes: a base case that's never reached; forgetting to return the
recursive result.
Boss: how many subsets does a 4-item list have, and how many calls?
Try it: flatten a list of lists of any depth.

Fact ideas: Python has no tail-call optimisation, and Guido explained why in
2009 blog posts; search Google for "recursion" and it asks "Did you mean:
recursion"; the Tower of Hanoi puzzle (Édouard Lucas, 1883) needs 2ⁿ − 1 moves.

## 9. Sorting (34 cards)

Colours: **cobalt, mint, sindoor**. Mix: S 10, P 8, Q 5, TF 3, B 3, O 3, T 2.

- Why sort: binary search, duplicates side by side, the top 3
- Bubble sort review, and stopping early when nothing swapped
- Selection sort: find the smallest, swap it to the front
- Insertion sort: like sorting cards in your hand (trace: the list after each pass)
- Counting the comparisons: all three are O(n²) (counter proof)
- Merge sort: split, sort halves, merge (the merge step on its own first, as an order card)
- Merge sort is O(n log n): count the work level by level
- Quick sort: pick a pivot, smaller left, bigger right (a list-comprehension version)
- Quick sort's bad day: already sorted input with the first item as pivot (count steps)
- Stable sorting: ties keep their order (sort students by marks, names stay in order)
- Python's own: `sorted`, `.sort()`, `key=`, `reverse=True`, sorting by two keys with a tuple
- Which sort when: interviews want you to say "I'd use the built-in, O(n log n)"

Mistakes: merge forgetting the leftovers of one half; quick sort dropping
items equal to the pivot; `key=len()`.
Boss: count comparisons of insertion sort on sorted vs reversed input.
Try it: merge sort in 12 lines.

Fact ideas: John von Neumann wrote merge sort in 1945 for the EDVAC; Tony
Hoare invented quick sort in 1959 (the Python pack tells this, so here the
angle is his later "billion-dollar mistake", null references); Tim Peters
wrote Timsort for Python in 2002, and in 2015 researchers found a bug in it
by formally proving it; Python 3.11 switched Timsort's merge rule to
"powersort"; Barack Obama, asked how to sort a million integers at Google in
2007, said "the bubble sort would be the wrong way to go".

## 10. Binary search (26 cards)

Colours: **haldi, peacock, gulabi**. Mix: S 7, P 6, Q 3, TF 2, B 4, O 2, T 2.

- Review: halve a sorted list; O(log n) by counting guesses
- The loop: `lo`, `hi`, `mid`, and `while lo <= hi` (trace card)
- Off-by-one bugs: `hi = mid` vs `hi = mid - 1` (the endless loop, taught by quiz)
- First position of a repeated value (keep searching left)
- Insert position: where would it go?
- `bisect.bisect_left` and `bisect_right`
- Binary search on the answer: smallest daily speed to finish reading in time, level 3
- Square root by binary search (whole numbers)
- Search in a rotated sorted list (light, level 3)

Mistakes: running it on an unsorted list; `mid = (lo + hi) / 2` gives a
float → TypeError as an index.
Boss: count the guesses to find the first 7 in a list of 1,000 sevens and eights.
Try it: a binary search that returns the insert position.

Fact ideas: the Python pack already tells the 2006 Java bug (Joshua Bloch,
`(low + high) / 2` overflowing) and the 16 years to a correct version, so
here the angle is why Python can't overflow (its whole numbers grow as big as
needed) as a true/false card with proof; `git bisect` finds the commit that
broke your code by binary search; John Mauchly described binary search in
1946.

## 11. Trees and BST (32 cards)

Colours: **mint, neel, gulabi**. Mix: S 10, P 8, Q 4, TF 3, B 2, O 2, T 3.

- A tree: a root, children, leaves; folders on your laptop are one
- A binary tree node: `value`, `left`, `right`
- Building a small tree by hand (the app shows the code; a drawing comes in a doodle)
- Height and size by recursion
- Preorder, inorder, postorder: where the print goes decides the order
- A binary search tree: smaller left, bigger right
- Insert and search in a BST, O(height)
- Inorder on a BST gives sorted order
- A lopsided BST is a linked list: O(n) (count steps for sorted inserts)
- Validate a BST (the trap: checking only children), level 3
- Lowest common ancestor in a BST, level 3
- Invert a tree (swap left and right)

Mistakes: forgetting `if node is None: return`; validating with only
the parent; mixing up height (edges vs nodes).
Boss: three traversals of one tree, which printed which?
Try it: a BST class with `insert` and `inorder`.

Fact ideas: Max Howell, who made Homebrew, tweeted in 2015 that Google
turned him down because he couldn't invert a binary tree on a whiteboard;
AVL trees (1962) by Georgy Adelson-Velsky and Evgenii Landis were the first
self-balancing trees; B-trees (Bayer and McCreight, 1970) keep most databases
fast.

## 12. BFS / DFS (26 cards)

Colours: **sindoor, haldi, peacock**. Mix: S 7, P 6, Q 3, TF 2, B 2, O 3, T 3.

- Breadth-first: level by level, with a deque (pop left, push children)
- BFS on a tree: level order (trace: the queue after each step)
- Depth-first: go deep first, with recursion or a stack
- DFS on a tree is preorder (review)
- Grids as graphs: up, down, left, right neighbours
- The visited set: why BFS on a grid loops forever without it (quiz)
- Shortest path in steps on a grid: BFS, counting levels
- Flood fill / counting islands, level 3
- BFS vs DFS: which for shortest path, which for "is there any path?"

Mistakes: marking visited too late (the same cell queued twice);
`pop()` instead of `popleft()` turns BFS into DFS.
Boss: BFS on a 3 × 3 grid, in what order are cells visited?
Try it: count the islands in a small grid.

Fact ideas: Edward F. Moore published BFS in 1959 to find the shortest
path through a maze; Konrad Zuse described it in 1945, in a thesis rejected
and published only in 1972; Charles Pierre Trémaux's 19th-century rule for
walking out of any maze is depth-first search.

## 13. Heaps: heapq (22 cards)

Colours: **neel, gulabi, mint**. Mix: S 7, P 6, Q 3, TF 2, B 1, O 1, T 2.

- A heap keeps the smallest on top; `heapq.heappush`, `heappop`, both O(log n)
- `heapify` turns a list into a heap in O(n)
- A heap list isn't sorted (`print(heap)` shows heap order)
- Python's heapq is a min-heap; a max-heap with negative numbers
- Top k: `heapq.nlargest(3, runs)`, and a size-k heap by hand, level 3
- Tuples in a heap: `(priority, task)`
- Merge sorted lists with a heap (light)
- Heapsort in three lines, O(n log n)

Mistakes: expecting `heap[1]` to be the second smallest; forgetting the
minus sign when popping a max-heap.
Boss: kth largest score with a size-k heap, trace the heap.
Try it: a hospital queue where the most urgent patient goes first.

Fact ideas: J. W. J. Williams invented the binary heap in 1964 for heapsort;
the "heap" of memory has nothing to do with this heap; operating systems pick
the next job from a priority queue.

## 14. Greedy (20 cards)

Colours: **peacock, cobalt, haldi**. Mix: S 6, P 5, Q 3, TF 3, B 1, O 1, T 1.

- Greedy: take the best-looking choice now and never look back
- Coins with Indian notes (500, 200, 100, 50, 20, 10): fewest notes, greedy works
- Greedy fails for coins 1, 3, 4 and amount 6 (code shows 3 coins vs 2), true/false with proof
- Activity selection: most talks in a day, sort by end time
- Meeting rooms: do any two overlap? (sort by start)
- Jump game: can you reach the end? level 3
- Proving greedy is hard; when it's wrong, DP takes over (set-up for 15)

Mistakes: sorting by start instead of end for activity selection;
trusting greedy without a counter-example check.
Boss: greedy vs the right answer on a tricky coin set.
Try it: fewest notes for any amount.

Fact ideas: David Huffman invented Huffman coding (1952) for a term paper so
he could skip his MIT final exam, beating his professor's method; Joseph
Kruskal (1956) and Robert Prim (1957) built cheapest networks greedily, and
Vojtěch Jarník had found Prim's method in 1930.

## 15. Dynamic programming basics (30 cards)

Colours: **gulabi, sindoor, neel**. Mix: S 9, P 7, Q 4, TF 2, B 2, O 2, T 4.

- The repeat problem: naive Fibonacci recomputes the same calls (counter, review of topic 8)
- Memoisation: remember answers in a dict (count calls again: 177 → 19 for fib(10))
- `functools.cache` does it for you
- Bottom-up: fill a list from the start (trace: the table filling)
- Only keep the last two: O(1) space
- Climbing stairs (1 or 2 steps): how many ways?
- Fewest coins for an amount (fixing topic 14's greedy failure)
- House robber: best total without taking neighbours, level 3
- Grid paths: ways to walk from top-left to bottom-right
- Longest common subsequence (light, level 3)
- How to spot DP: "how many ways", "the best", overlapping smaller problems

Mistakes: a memo dict defined inside the function (forgets every call);
off-by-one table size; wrong base cases (`ways[0] = 1`).
Boss: count the calls of fib(20) with and without a memo.
Try it: climbing stairs with 1, 2 or 3 steps at a time.

Fact ideas: Richard Bellman named "dynamic programming" in the 1950s partly
to hide maths research from a Secretary of Defense who hated the word, by his
own account; Fibonacci-style counting appears in the work of Indian prosodists
(Virahāṅka, Hemachandra) on poetic metres (the Python pack tells the Pingala
angle, so this is the "count the ways" angle); diff tools and spell-checkers
run DP (edit distance, Levenshtein 1965).

## 16. Graphs (28 cards)

Colours: **cobalt, haldi, sindoor**. Mix: S 9, P 6, Q 4, TF 2, B 2, O 2, T 3.

- A graph: nodes and edges; friends, flights, roads
- Directed vs undirected, weighted vs not
- Adjacency list as a dict of lists (the everyday one) vs a matrix
- Degree: count neighbours
- BFS and DFS on a graph (review of 12, with a visited set)
- Connected components: how many friend groups?
- Cycle in an undirected graph (light)
- Topological sort: course order from prerequisites (Kahn's algorithm with in-degrees), level 3
- Dijkstra's shortest path with heapq, in two cards and a try-it, level 3
- Which algorithm when: BFS for unweighted, Dijkstra for weights, topo sort for order

Mistakes: adding an undirected edge only one way; a missing visited set;
Dijkstra on negative weights (quiz).
Boss: Dijkstra on a 4-city map, trace the distances.
Try it: course schedule: can you finish every course?

Fact ideas: Leonhard Euler's 1736 Königsberg bridges problem started graph
theory; Edsger Dijkstra designed his shortest-path algorithm in about 20
minutes at a café in Amsterdam in 1956, without pencil and paper (the Python
pack tells this, so here it sits beside the Dijkstra cards, retold from his
2001 interview); Google's PageRank (1998) ranks pages as a graph; the four
colour theorem (1976) was the first major proof done with a computer.

## 17. Classic interview problems, as series (48 cards, 8 series)

Colours: **mint, cobalt, gulabi**. Each part is an active card where it can
be; the last part is the whole solution as a try-it card (up to 12 lines).
Each series ends with the Big O of the final answer.

In the feed, Merge two sorted lists comes 4th, right after Reverse a linked list, so the two linked-list series sit together; Best time to buy and sell comes 5th.

| # | Series | Parts, roughly |
|---|---|---|
| 1 | Two sum | the slow double loop (count pairs) → the dict idea → one pass → what if no answer → the whole program |
| 2 | Valid brackets | one kind of bracket with a counter → three kinds need a stack → the matching dict → leftovers → whole program |
| 3 | Reverse a linked list | the nodes → prev/curr/next (trace) → the loop → return the new head → whole program |
| 4 | Best time to buy and sell a stock | double loop → track the lowest price so far → one pass → whole program |
| 5 | Merge two sorted lists | two pointers on Python lists → leftovers → linked-list version → whole program |
| 6 | Maximum subarray (Kadane) | all subarrays (count them) → running sum → reset when negative → whole program |
| 7 | Number of islands | the grid → neighbours → DFS sink → count → whole program |
| 8 | Climbing stairs | the recursion → memo → bottom-up → two variables → whole program |

Fact ideas: FizzBuzz became an interview filter after Imran Ghory's and Jeff
Atwood's 2007 posts; LeetCode-style "patterns" lists; a reminder card that
interviewers grade talking through your idea, not just the code (as a quiz).

## Wave 6: harder interview patterns (approved, written)

Four topics after topic 17, in the same feed: the patterns that come up most
in placement and interview rounds once the classics are done. About 94 path
cards and 12 facts, 106 cards, so the pack grows to about 665. No engine work:
every card uses types and fields that already exist. One new habit: the
`memory` picture (from the Python pack) shows the most common backtracking
bug, saving `path` instead of a copy of it.

| Wave | Topics | Path cards | Engine work |
|---|---|---|---|
| 6 | 18 Backtracking, 19 DP 2, 20 Bit manipulation, 21 Tries | 94 | none |

### 18. Backtracking (26 cards)

Colours: **sindoor, neel, haldi**. Mix: S 7, P 6, Q 2, TF 2, B 3, O 2, T 4.

- The pattern in three moves: choose, explore, un-choose (`path.append`, recurse, `path.pop()`)
- Subsets again, built with one shared `path` (review of topic 8)
- Saving answers: `result.append(path[:])`, not `path` (a memory picture shows every answer pointing at one list)
- Permutations with a `used` set: n! orders, counted for n = 3, 4, 5
- Combinations: pick k of n (two openers from four batters), a start index stops repeats
- Combination sum: coins that add to a target, each coin reusable, level 3
- Pruning: stop as soon as the total passes the target (count the calls with and without)
- Repeated items: sort first, then skip an item equal to the one before it
- Word search on a grid: mark the cell, try four neighbours, unmark (review of topic 12)
- N-Queens on a 4 × 4 board: two solutions, level 3

Mistakes: saving `path` instead of `path[:]`; forgetting to pop
(un-choose); a loop that starts at 0 every time (repeats like [1, 2] and
[2, 1] in combinations).
Boss: how many calls does pruning save on one combination sum? (arcade trace)
Try it: every word a phone keypad can make from "23" (letter combinations).

Fact ideas: the eight queens puzzle (Max Bezzel, 1848; 92 solutions);
Sudoku solvers are backtracking with good pruning; Derrick Lehmer's name
"backtrack" (1950s). The fact writer checks each before use.

### 19. Dynamic programming 2 (30 cards)

Colours: **peacock, gulabi, cobalt**. Mix: S 8, P 7, Q 3, TF 2, B 3, O 2, T 5.

- The recipe, said in words before any code: what is `dp[i]`, where does it start, what does it build from
- Coin change, counting the ways (review of topic 15's fewest coins): loop the coins outside, or you count orders twice
- 0/1 knapsack: a 5 kg bag, the best value; the 2D table (trace), level 3
- Knapsack in one row: go through the weights backwards, or an item gets used twice
- Longest increasing subsequence: O(n²) with `dp[i]` = best run ending at i (and a quiz on the O(n log n) idea with `bisect`)
- Longest common subsequence, the full table (topic 15 was light)
- Edit distance: fewest edits from "chai" to "chat", the 2D table (review of the Levenshtein fact)
- Word break: can "chaisamosa" be split into menu words? (a set from topic 4)
- Grid paths with blocked cells (review of topic 15's grid)
- Space saving: a 2D table that only ever reads the row above needs just two rows

Mistakes: a table one too short (`n` instead of `n + 1`); the 1-row knapsack
walking forwards; coin ways with the loops swapped (counts 1 + 2 and 2 + 1 as two).
Boss: fill the knapsack table (arcade trace).
Try it: edit distance between two words you type in.

Fact ideas: the knapsack problem's name (Tobias Dantzig, early 1900s, to be
checked); `diff` was built on LCS (Hunt and McIlroy, 1976); DNA alignment
runs the edit-distance table (Needleman and Wunsch, 1970). No repeat of the
Levenshtein or Bellman facts already in the pack.

### 20. Bit manipulation (20 cards)

Colours: **neel, mint, sindoor**. Mix: S 6, P 6, Q 2, TF 2, B 2, O 1, T 1.

- Binary in Python: `bin(13)` is `'0b1101'`, `int("1101", 2)` is 13
- `&`, `|`, `^` work on the bits of numbers; `and` and `or` work on True/False (the beginner trap)
- Shifts: `<< 1` doubles, `>> 1` halves and rounds down
- Odd or even with `n & 1`; a power of two with `n & (n - 1) == 0`, level 3
- Counting the 1 bits: `bin(n).count("1")` and `n.bit_count()`
- XOR facts: `a ^ a` is 0 and `a ^ 0` is `a`, so XOR-ing a list finds the one number without a pair
- Bitmasks: a set of up to 20 things as one number; every subset by counting from 0 to 2ⁿ − 1 (review of topic 18)
- Python's numbers never overflow, unlike a 32-bit int in C or Java; `~5` is -6 (light)

Mistakes: `2 ^ 3` meant as a power (it's 1); `6 and 3` where `6 & 3` was
meant (3, not 2). (Unlike C, Python reads `n & 1 == 0` as `(n & 1) == 0`, so
that famous C trap doesn't apply; a quiz can say so.)
Boss: find the lonely number in a list with one XOR pass (arcade predict).
Try it: print the 1-bit count for 0 to 8 beside each number in binary.

Fact ideas: Leibniz's 1703 paper on binary numbers; Claude Shannon's 1937
master's thesis tied switch circuits to logic; chess engines store the board
as 64-bit "bitboards". (The Python pack already has Tukey and the word "bit".)

### 21. Tries (18 cards)

Colours: **haldi, peacock, gulabi**. Mix: S 6, P 4, Q 2, TF 1, B 2, O 1, T 2.

- The problem: autocomplete on a menu ("sa" → samosa, sambar)
- A trie as nested dicts, one letter per level, plus an end mark: `{"t": {"e": {"a": {"$": True}}}}`
- Inserting a word with `setdefault`, letter by letter
- Whole word or only a prefix? The end mark decides ("sam" vs "samosa")
- Every word under a prefix: a DFS from that node (review of topic 12)
- The cost: insert and search are O(length of the word), however many words are stored
- Trie, set of words, or a sorted list with `bisect`: which wins for which question (quiz)
- The class version: `TrieNode` with `children` and `is_end`, level 3

Mistakes: no end mark (every prefix counts as a word); a search that adds
nodes as it looks.
Boss: how many nodes do "tea", "ten" and "to" make? (arcade predict)
Try it: an autocomplete for a list of snacks you type a prefix for.

Fact ideas: the name comes from "retrieval" (Edward Fredkin, 1960; René de la
Briandais's 1959 paper came first); old phones' T9 predictive text; internet
routers pick a route by the longest matching address prefix.

### Wave 6 choices

- **Where the topics go:** after topic 17, as a "harder patterns" stretch,
  so anyone who reached the interview series keeps going. Nobody's progress
  moves, since cards are keyed by id.
- **Left for a wave 7:** union-find, interval problems (merge intervals,
  meeting rooms), segment and Fenwick trees (more for coding contests than
  placements), and the "mock interview" mode, which needs app work: a timed
  run of a few mixed cards with a score at the end.

## Wave 7: intervals, union-find, range queries, and a mock round (approved, written)

Three more topics after topic 21, and the pack's first piece of app work: a
**mock round**, a short timed set of mixed cards with a score at the end,
like a real interview round. About 58 path cards and 10 facts, 68 cards, so
the pack grows to about 733.

| Wave | Topics | Path cards | Engine work |
|---|---|---|---|
| 7 | 22 Intervals, 23 Union-find, 24 Range queries | 58 | the mock round (any pack can opt in) |

### 22. Intervals (22 cards)

Colours: **mint, sindoor, neel**. Mix: S 6, P 5, Q 2, TF 2, B 3, O 1, T 3.

Topic 14 already asked "do any two meetings clash?" and picked the most
talks for one room. This topic does the rest of the interval family.

- An interval as a pair `(start, end)`; two overlap when each starts before the other ends: `a[0] < b[1] and b[0] < a[1]`
- Touching ends, `(1, 3)` and `(3, 5)`: overlap or not? Say which in the interview (a quiz)
- Merge overlapping intervals: sort by start, then grow the last merged one or start a new one, O(n log n)
- Insert a new booking into a sorted, merged list
- Fewest meetings to cancel so none clash (review of topic 14: sort by end)
- Rooms needed for a day: +1 at each start, −1 at each end, sorted, and the highest running total (a sweep)
- The same with a heap of end times (review of topic 13), level 3
- Where two people's free slots meet: two pointers over two sorted lists
- Free gaps between the day's bookings

Mistakes: merging after sorting by end; comparing with the first merged
interval instead of the last; at the same time, handling a start before an
end (one room too many).
Boss: how many rooms does this day need? (arcade trace of the sweep)
Try it: merge a day's bookings and print the free slots.

Fact ideas: calendar apps' "find a time"; how airports or hospitals plan
gates and beds; Gantt charts (Henry Gantt, 1910s). The fact writer checks
each before use.

### 23. Union-find (20 cards)

Colours: **gulabi, cobalt, mint**. Mix: S 6, P 5, Q 2, TF 2, B 2, O 1, T 2.

- The problem: friendships keep arriving; are two people in the same group *right now*? (BFS from topic 16 would start over every time)
- A `parent` list: everyone starts as their own group's leader
- `find` walks up to the leader; `union` points one leader at the other
- Path compression: on the way up, point everyone straight at the leader (count the steps before and after)
- Union by size: hang the smaller group under the bigger one
- Counting groups: start at n, and every real union takes one off
- A cycle in an undirected graph: an edge whose ends already share a leader
- Kruskal's cheapest network: sort the roads by cost, keep a road only if it joins two groups, level 3
- The cost: with both tricks, each operation is "almost O(1)" (light, no maths)

Mistakes: `parent[a] = b` instead of linking the two leaders; a `find` that
forgets to return; counting a union of two people already in one group.
Boss: how tall does the tree get with and without union by size? (arcade predict)
Try it: friend groups from a list of pairs, printed as groups.

Fact ideas: Bernard Galler and Michael Fischer's 1964 paper; Robert Tarjan's
1975 proof that it's almost constant (the inverse Ackermann function, named
only); Joseph Kruskal's 1956 paper; Otakar Borůvka's 1926 power-grid
problem in Moravia.

### 24. Range queries: prefix sums, Fenwick and segment trees (16 cards)

Colours: **haldi, neel, gulabi**. Mix: S 5, P 4, Q 2, TF 1, B 1, O 1, T 2.

All level 3: this is more for coding contests and top-company rounds than
most placement tests, so it comes last, and the plan says so on its first card.

- Prefix sums again (topic 2): any range total in O(1), until one score changes and the whole list is rebuilt, O(n)
- A **Fenwick tree** (binary indexed tree): each box holds the total of a stretch whose length is set by `i & -i` (review of topic 20)
- Fenwick add and prefix total, both O(log n): count the boxes each one touches
- A **segment tree** for the smallest in a range: a list of 2n, leaves at the back, each parent the min of its two children
- Segment tree update and range query, O(log n)
- Which to use: no updates → prefix sums; sums with updates → Fenwick; min or max with updates → segment tree (quiz)

Mistakes: a 1-based Fenwick tree used from index 0 (shown by counting
steps, never by a loop that hangs); forgetting to update the parents.
Boss: which boxes does a Fenwick add at 3 touch in a tree of 8? (arcade trace)
Try it: a live scoreboard that changes one score, then asks a range total.

Fact ideas: Peter Fenwick's 1994 paper (for compressing data, by counting
how often each symbol appeared); segment trees from Jon Bentley's 1977 work
on Klee's rectangle problem.

### The mock round (app work, for any pack)

A round is a few cards in a row with a clock, then a score, like a short
interview round. It's in the engine, not the DSA pack, so other packs can
switch it on too; only the DSA pack does for now.

- **Switching it on:** `pack.json` gets `"mock": {"cards": 6, "minutes": 10}`. The checker checks it; packs without it look the same as today.
- **Starting one:** the pack's poster on the pack picker gets a small "Mock round" button under "Continue".
- **Which cards:** 6 cards drawn from topics the reader has already reached, only kinds you answer (predict, quiz, true/false, bug, order, trace, pick), never series parts, try-its or facts. At most two from one topic. Cards never answered or answered wrong come first. Easiest first, by level. The draw is a plain function in `src/engine/` with its own tests.
- **During the round:** the same cards and buttons. The answer is saved, but no verdict, explanation or "tell me more" until the end, as in an interview. The time left shows as plain text in the header ("7 min left"), changing once a minute, since nothing on a card may move while you read it. When time runs out, the round ends and the rest count as skipped.
- **At the end:** a score page in the pack's colours: "4 of 6", the time used, and one row per card, right or wrong, that opens the card with its answer and explanation. Answers count in the pack's normal progress, so wrong ones come back later.
- **Kept on the phone:** each pack's last 10 rounds; the poster shows the best score.

### Wave 7 choices

- **Range queries (topic 24):** in, as a last, all-level-3 topic. It could be dropped to keep the pack about placements.
- **Mock round feedback:** only at the end (the default above), or a verdict after each card.
- **Order of work:** the three topics' writers work while I build the mock round; each lands as its own commits, and the APK gets the round once its tests and checks pass.

## Wave 8: placement-test maths, grids, string search, design questions, and a mistakes round (approved, written)

Waves 1–7 cover the patterns interviews name. Wave 8 fills the gaps that
placement tests and real rounds keep hitting: the maths questions in online
coding tests, 2D grids, finding a word in a long text, and "design a class"
questions. About 80 path cards and 12 facts, 92 cards, so the pack grows to
about 825. Plus one small piece of app work: a **mistakes round**.

| Wave | Topics | Path cards | Engine work |
|---|---|---|---|
| 8 | 25 Maths for coding tests, 26 Grids, 27 Finding text, 28 Design questions | 80 | the mistakes round (any pack with rounds) |

### 25. Maths for coding tests (22 cards)

Colours: **sindoor, mint, cobalt**. Mix: S 6, P 5, Q 2, TF 2, B 3, O 1, T 3.

Online placement tests (the first round at most companies) ask these more
than anything in topics 18–24.

- Digits: `n % 10` and `n // 10` to take a number apart (sum of digits, reverse a number, palindrome number)
- Is it prime? Try divisors only up to √n: `i * i <= n`, O(√n) (count the steps for n = 97 and 10007)
- The **sieve of Eratosthenes**: every prime up to n at once, crossing out multiples from `i * i`
- GCD by Euclid's remainders (`a, b = b, a % b`), then `math.gcd`; LCM from GCD
- "Print the answer modulo 10**9 + 7": why tests say it (the number would be huge), and taking `%` at every step
- Fast power: `pow(base, exp, mod)`, and why squaring makes it O(log n) (review of topic 8)
- Counting without listing: n choose k with `math.comb`, and when a formula beats a loop (sum 1 to n), level 3

Mistakes: `range(2, n)` for primes (O(n), times out); 1 counted as prime;
`%` only at the end, after the number got huge (shown by digit count, never by timing).
Boss: the sieve up to 30, trace the crossed-out list (arcade).
Try it: print every prime under 100, and how many there are.

Fact ideas: Eratosthenes measured the Earth too (about 240 BCE); Euclid's
algorithm in the *Elements* is one of the oldest still in use; Aryabhata's
*kuttaka* (around 499 CE) solved remainder puzzles in India; why 10**9 + 7
(a prime that fits in 32 bits, and two of them multiply inside 64).

### 26. Grids (20 cards)

Colours: **peacock, haldi, neel**. Mix: S 6, P 4, Q 2, TF 2, B 2, O 2, T 2.

Topic 2 showed one cinema hall as a list of rows, and topics 12 and 17
walked grids with BFS. This topic is the grid questions themselves.

- A grid as a list of lists: `grid[row][col]`, rows first; `len(grid)` and `len(grid[0])`
- The trap: `[[0] * 3] * 3` makes three names for one row (a memory picture), and the fix
- Walking a grid: two loops, O(rows × cols); the four neighbours with a list of moves and a bounds check
- Transpose with `zip(*grid)`, then rotate 90° (transpose, then reverse each row)
- Spiral order: peel the top row, then turn (level 3)
- Search a grid sorted by rows and columns: start top-right, O(rows + cols) (level 3)
- 2D prefix sums for any rectangle's total (review of topic 24), level 3

Mistakes: `grid[col][row]`; a bounds check that lets -1 through (Python
reads it as the last row); the shared-row list.
Boss: spiral order of a 3×3 grid (arcade trace).
Try it: rotate a small "image" of `#` and `.` and print it before and after.

Fact ideas: Conway's Game of Life (1970) runs on a grid with neighbour
counts; spreadsheets are grids (VisiCalc is already in the Python pack: skip
it); how a phone camera stores a photo as a grid of numbers.

### 27. Finding text in text (18 cards)

Colours: **gulabi, cobalt, haldi**. Mix: S 5, P 4, Q 2, TF 2, B 1, O 1, T 3.

The pack's "Still out" list had string matching; this is the part interviews
ask, all level 3 after the first few cards.

- `"chai" in text`, `text.find`, `text.count`: Python already does it, and saying so is fine in a round
- The plain way by hand: try every start, compare up to m letters, O(n × m) in the worst case (count the comparisons on "aaaa…ab")
- A **rolling hash** (Rabin–Karp): turn a window of letters into one number, slide it by removing the first letter and adding the next, O(1) a step; check the letters on a match
- Why a matching hash still needs a check (two windows can share a number)
- KMP's idea, lightly: when a match fails, the pattern's own prefix table says how far to jump; the table for "abab" and "aabaa" (trace), never the whole search
- Which to say in an interview: `in` for real code, rolling hash for "many patterns" or "repeated substring" questions

Mistakes: forgetting the last window (`range(n - m)` instead of `n - m + 1`);
trusting a hash match without checking; recomputing each window's hash from scratch (O(n × m) again).
Boss: slide a rolling hash across "chaichai" for "ai" (arcade trace).
Try it: find every place a word appears in a sentence, by hand, and check against `text.find`.

Fact ideas: Knuth, Morris and Pratt published together in 1977, having
found it separately; grep and Ctrl+F; Boyer–Moore (1977) jumps ahead by
reading the pattern backwards (check it isn't the pack's Boyer–Moore voting card).

### 28. Design questions (20 cards, one 5-part series)

Colours: **neel, sindoor, mint**. Mix: S 6, P 4, Q 2, TF 2, B 2, O 2, T 2.

"Design a class that…" questions, with the classes from topic 7. Each one is
a small class whose methods must all be fast.

- What these questions want: the methods, each method's Big O, then the code
- A stack that knows its smallest: a second stack of minimums, every method O(1)
- A queue from two stacks: amortised O(1), said plainly ("most calls are cheap; the rare slow one is paid for by the cheap ones")
- A hit counter for the last 5 minutes with a deque (review of topic 6)
- **Series: LRU cache, 5 parts**: what "least recently used" means; a dict alone can't tell the oldest; `OrderedDict` and `move_to_end`; evicting with `popitem(last=False)`; the whole class as a try-it. Interviewers may then ask for a hand-made linked list version: one card says what it would look like, no code
- `functools.lru_cache` as the everyday version (review of topic 15's memo)

Mistakes: a min stack that forgets to pop its minimums too; `get` that
doesn't count as a use; evicting the newest item.
Boss: an LRU cache of size 2 through five calls, trace which key is evicted (arcade).
Try it: the LRU cache series' last part.

Fact ideas: CPU caches and LRU; László Bélády's 1966 paper on the best
possible eviction (evict what's needed furthest in the future, which no real
cache can know); Python's own `lru_cache` arrived in Python 3.2 (check).

### The mistakes round (app work, for any pack with rounds)

The mock round asks cards you haven't got right yet, mixed with new ones.
The mistakes round asks only the cards you got wrong, as practice.

- **Where:** a second button on the score page and on the pack's poster, "Redo my mistakes (5)", shown once the pack has at least 3 wrong answers.
- **How it differs from a mock round:** no clock, and a verdict right after each card (it's practice, not a test). Up to 10 cards, oldest mistake first.
- **Progress:** today a card keeps its first answer for good. A right answer in a mistakes round will add a `fixedAt` time to that card, so it leaves the list; its first answer and the pack's "answers right" count stay as they are.
- **Engine:** the draw goes in `src/engine/mock.ts` beside the mock round's, with tests; it switches on with the pack's `mock` setting, so it needs no new pack.json field.

### Wave 8 choices

- **Topic 27 (finding text):** in, as a mostly level-3 topic. It could be dropped, as topic 24 could have been.
- **The mistakes round:** in by default. It is the first piece of the roadmap's "cards answered wrong come back", so it could instead wait for whichever lane builds spaced repetition for every pack.
- **The LRU cache series:** 5 of topic 28's 20 cards, like topic 17's series.

---

## Writing style for this pack

- Hooks ≤ 12 words, curiosity first, no jargon in the hook.
- Bodies ≤ 60 words; explanations one line of *why*, and for speed cards, the
  Big O in it ("one pass, so O(n)").
- Code ≤ 7 lines (aim for 5), lines ≤ 34 characters, try-it ≤ 12. Everyday
  names with a light Indian flavour: `runs`, `train_seats`, `chai_queue`,
  `marks`, `cities`; `i`, `j`, `lo`, `hi`, `mid`, `left`, `right`, `node` are
  fine, since interviews use them and the cards teach them.
- No Hindi or Hinglish words in the UI; Indian names in examples are fine.

## Not in this plan (later, if the pack works)

Tries, bit manipulation, backtracking and DP 2 moved into wave 6; union-find,
intervals, range queries and the mock round into wave 7; maths, grids,
string search (rolling hash, KMP's idea) and design questions into wave 8.
Still out: sparse tables, network flow, suffix arrays, full KMP code, and
anything past what placement and interview rounds ask.

## Decided

- **Trace cards:** yes, built in wave 1 (`trace` type).
- **Waves:** five, as above.
- **Picker name:** "DSA".
