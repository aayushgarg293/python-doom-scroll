# Git & the terminal pack: content plan

Pack #3 in the same app, beside Python and SQL. Beginners are scared of the
command line and of Git. This pack makes them comfortable with both, one
command per card. Writers work from this file, so change it here first.

**Status:** plan approved. Hashes are masked (open question 1: Aayush chose
masking). Wave 0 is done: the shell runner (`scripts/termcheck.py`), its tests,
the pack skeleton and the shared setups. All five waves are written: the
whole terminal part, topics 1–11 (126 cards), Git topics 12–17 (89 cards:
why, init, status, add, commit, log), 18–22 (77 cards: diff,
.gitignore, branches, merge, conflicts) and 23–26 (63 cards: undo,
remotes, pull requests, and the 8-part team-day series), and 39 facts:
394 cards. Stage 2 (topics 27–44: terminal power tools, then Git day to
day) is planned below. Wave 6 is written: topics 27–31 (68 cards: head,
tail and wc, wildcards, grep, pipes, sort and uniq) and 6 facts; wave 7
is written: topics 32–36 (56 cards: output and errors, find, scripts,
shortcuts, and the 6-part order-report series) and 6 facts; wave 8 is
written: topics 37–41 (70 cards: stash, looking back, tags, fetch and
remote branches, rebase) and 6 facts; wave 9 is written: topics 42–44
(33 cards: good habits, GitHub around Git, and the 8-part fork series)
and 6 facts. **Stage 2 is done: the pack has 645 cards.** Stage 3
(topics 45–60: scripts that think, then Git rescue and power tools) is
under way. Wave 10 (topics 45–49, 68 cards: for, if and tests, while and
counting, cut/tr/sed, diff and tar) and wave 11 (topics 50–53, 44 cards:
the environment, permissions, programs that run, the "Close up the shop"
series) are written, each with 6 facts, so part 5 is done. Wave 12
(topics 54–57, 49 cards: reflog, cherry-pick, tidying commits, bisect) and
6 facts begin part 6, so the pack has 824 cards. Wave 13 is last: hooks,
config and aliases, and the "Who broke the prices?" series. The pack is in the app: the picker shows it, cards draw the `$ `
prompt, the starting point ("STARTING POINT" above the code) and, where a
card shows ●●●●●●●, the pack's `maskNote`.

Lessons from waves 1–12, for the next writers:
- Check with the Git CI uses (2.56.1 in December 2026). Messages and date
  formats change between versions: 2.43 and 2.56 already differ. The checker
  prints the version it ran with.
- An option is at most 60 characters, line breaks included, so two-line
  answers with an error message rarely fit. Use short file names in those.
- An order card's output only shows after you answer, so its hook must give
  away the order ("a typo, then capitals, then success").
- A predict card can't have an empty answer. "Prints nothing" becomes a
  true/false card with a proof, or a predict that ends with `ls`.
- GNU `mkdir` quotes names with curly quotes (‘shop’); `ls`, `touch` and `cat`
  use straight ones. Copy what the checker prints.
- Cards show **GNU coreutils**' messages (Git Bash, most Linux). Ubuntu 26.04
  ships uutils instead, which words some errors differently (`mkdir:
  chai-shop: File exists`) and prints `cat`'s errors after the file
  contents. So the CI checks job stays on ubuntu-24.04, and the checker
  refuses to run without GNU coreutils.
- Mac wording differs (zsh: `zsh: command not found: PWD`; BSD tools:
  `ls: chai-shp: No such file or directory`). It goes in a `quirk`, never in
  the answer.
- `cp`, `mv`, `rm` and `rmdir` quote names with straight quotes, unlike
  `mkdir`. When a name has a space, `ls` puts quotes around it and adds a
  space before the other names.
- `mv menu.txt old` quietly renames the file when there's no `old` folder;
  `old/` refuses instead. Good bug-card material.
- Moods: `zine` is for history and stories, not for a safety card or a
  how-to. A mood goes on about 1 card in 8, and the boss cards already
  take `arcade`.
- Don't write "this pack never…" about cards in other files: some other
  card usually does it.
- A try-it card works inside its own folder (`practice`, `cp-test`) so a
  learner's own files never show up, and it may tidy up with `rm -r` at the
  end once `rm` has been taught, but never a folder holding a repo (next
  point).
- Git's history files are read-only, so for a normal user plain `rm -r` on
  a repo (or `.git`) stops to ask about each one. The checker runs cards as
  an ordinary user (`nobody` when started as root) so it sees those
  questions too. Use `rm -rf` and say why, or leave the folder. And a card
  that deletes a repo after committing can't have its ids masked: avoid it.
- Git 2.56 still names a new repo's first branch `master`, with a long hint,
  unless `init.defaultBranch` is set. The checker sets it to `main`; card
  `git-init-003` teaches the setting. Keep saying `main`.
- Full `git status` and most `fatal:` lines are longer than an option's 60
  characters. Show them on syntax and bug cards; ask predicts with
  `git status --short`, a quiz, or a true/false with a proof.
- `git config --global user.name "Riya Sharma"` is over the 34-character
  code line, so the set-up commands live in quiz options and body text.
- Behaviour cards rely on: `git status --short` lists untracked (`??`)
  files last; rewriting a file with the same text leaves it clean; if one
  name given to `git add` doesn't match, it adds nothing at all;
  `git commit -m Add menu` takes `menu` as a file name.
- `/dev/null` is fine in hidden code (proofs, setups), never in shown code.
- The checker masks every id Git could show, including the ones `git diff`
  prints for an edit Git hasn't stored yet, and ids from a repo the card
  deleted afterwards. Any other hex run is still refused.
- An empty merge message doesn't call the merge off: Git says "Not
  committing merge" and stays mid-merge until `git commit`.
- Switching branches carries an edit along only if the file is the same on
  both branches; otherwise Git refuses ("would be overwritten by
  checkout"). Mid-merge, `git switch` is refused too.
- `git add .` skips ignored files without a word; only naming one gets the
  refusal. An untracked folder shows as `?? bills/`, not its files.
- `--stat` for a changed line (` menu.txt | 2 +-` plus its total) is over
  an option's 60 characters; it fits only when lines are just added or
  removed.
- Several checkers running at once used to fail now and then with a false
  "timed out" on cards ending in `rm`: the checker closed the terminal a
  moment too soon. Fixed; a real timeout still means a card is waiting for
  typing.
- Remotes are folders: `shop-with-server`'s origin is `../server.git`, but
  a clone made from `~` (Arjun's, or a try-it's) stores the full path, so
  its pushes print `To /home/riya/server.git`. Pull prints `From
  ../server`, without `.git`. `git remote add origin ../server.git` is 35
  characters: kept, with its warning, since learners type exactly that.
- A try-it that builds its own server clones an empty repo: `warning: You
  appear to have cloned an empty repository.` And its `git push -u origin
  main` fails (`src refspec main does not match any`) where the learner
  never set `init.defaultBranch`; each such body says so.
- `git commit --amend` keeps the original commit's `Date:` line in its
  output; `git revert` has no `-q` (in a setup, use `--no-edit` and send
  the output to `/dev/null`).
- A try-it may carry a `setup` and `scene` when it builds on an earlier
  try-it's folder (`git-prs-014` picks up `remote-test`), so two try-its
  don't teach the same steps.
- In a series, each part's hidden `setup` replays every earlier part, so
  any part stands alone; keep branch names and commit messages identical
  from part to part.
- Only `body` is drawn with markdown. Hooks, explanations, notes, scenes,
  quirks and quiz options are plain text, so the checker refuses a
  backtick or `**` there (34 terminal cards had shown them as is).
- A learner sees a setup's `says` line, never its files. `shop-orders`
  lists its orders there; a card about other contents uses `files` or its
  own `scene`.
- The checker runs code with `bash -c`, where `!` is never a history
  shortcut, but a learner's terminal expands it (`"#!/bin/bash"` gives
  `event not found`). So a typed `!` outside single quotes is refused.
- `find` lists files in the disk's order, so a shown `find` ends in
  `| sort` (or `| wc`, for a count); inside a repo it also lists `.git`'s object files (refused
  as ids). `which`, `man`, `ps`, `df` and `du` are refused (they depend on
  the machine). `history` prints nothing in the checker.
- GNU pads `wc` without a file name and `uniq -c` counts (7 wide); a Mac
  pads differently (quirk). `sort` follows the language settings, so
  sorted words stay lower-case. `sort -rn` puts ties in reverse A to Z.
- Long pipelines pass 34 characters quickly: split them with in-between
  files on order cards, or show the one-liner in options and bodies.
- Writing a script with `echo '...' >> name.sh` eats most of a line;
  `r=report.sh` then `>> $r` buys room. Script lines go in single quotes,
  so `$1` and `!` reach the file untouched.
- `--help` output is safe only for its usage line and one-line summary
  (GNU coreutils and grep); Git's `-h` wording changes between versions.
  `type cd` is fine, `type ls` names a machine-dependent folder.
- A try-it that picks up an earlier try-it's folder (branch-test,
  remote-test) must say which branch to be on first: the earlier card may
  have left the learner on another one.
- Git surprises found in wave 8: `--author` matches the email too (so it
  is case-sensitive only as text); `git log -S` counts a word, so a rename
  that keeps it isn't found; mid-rebase HEAD is the branch you're replaying
  onto; `git rebase --abort` lands on your own branch; a plain `git fetch`
  keeps deleted branches until `--prune`; `git pull` only brings tags whose
  commits it brings; `git tag` sorts as text (v1.10 before v1.8).
- Fork stories use `open-project` (Meera's upstream.git and Riya's
  fork.git) and `my-fork` (already cloned). Rewriting a file with echo
  takes 40+ characters a line: do the edit in a hidden setup and show the
  echo lines in the body. `git remote add upstream ../upstream.git` is
  39 characters, kept on purpose with its warning.
- The checker refuses `ed25519` (it looks like a hash), so SSH cards don't
  name the key file. GitHub facts stay general: no URLs, usernames or
  real tokens.
- One-line loops and ifs pass 34 characters fast: use one-letter loop
  variables, `[ test ] && echo` as a short if, or put the loop in a
  script shown with `files` (a card can't have both `files` and `start`;
  with no start, files land in ~). Typed code with several lines of one
  loop runs but shows no `>` prompts, so keep each typed line whole.
- The checker refuses an unfinished if/for/while (a terminal waits at
  `>`) and a syntax error that isn't the last line. `sed 's/ /-/'` trips
  the absolute-path rule (a `/` after a space): use `tr ' ' -`.
- `files` names are plain (no `.env`): make dotfiles in a hidden `setup`
  with a `scene`. A `files` note holds at most 6 lines; a longer script
  goes in the setup, shown with `head`.
- Background jobs: typed `&` prints a process number that changes every
  run, so job cards run their `&` lines inside a script (`bash x.sh`),
  which prints no job line, and end it with a `kill`.
- Editors: `git commit --fixup` opens none, so it can be typed; `rebase -i`
  can be driven in a hidden proof with `GIT_SEQUENCE_EDITOR="sed -i …"`.
- Plain `git commit` finishes a one-commit cherry-pick (unlike rebase).
- bisect: a finished bisect leaves HEAD on the last commit tested, not the
  culprit; `git bisect view --format=%s` names it. A script that can't run
  gives exit 126 ("bogus exit code"). `files` with no start land in `~`,
  so check scripts are run as `bash ~/check.sh`.
- A topic id can be a TypeScript reserved word (`while`); its import in
  index.ts then needs another name (`whileLoops`).
- Keys (Tab, arrows, Ctrl+C, q in `man`) can't run on a card: teach them
  with quizzes and true/false cards, and claim only what holds on every
  terminal (Windows Terminal does copy with Ctrl+C when text is selected).

## Who it's for

Someone who has never opened a terminal. They may know a little Python or SQL
from the other packs, but this pack never assumes it. Every idea is explained
from zero, one command per card, plain words, jargon explained the first time.

The goal: by the end, they can move around folders and handle files in a
terminal without fear, keep a project in Git, work on a branch, fix a merge
conflict, push to and pull from a shared repo, and know what a pull request is.

## The world of the pack

- The learner's computer belongs to **Riya**: home folder `/home/riya` (`~`).
  The project is `~/chai-shop`, a small shop's files: `menu.txt`,
  `prices.txt`, `notes.txt`. Later, a teammate, **Arjun**, works on the same
  project from his own copy.
- File and folder names: lower case, no spaces (`chai-shop`, `menu.txt`), so
  `ls` sorts the same everywhere. One card teaches why spaces are a pain.
- Indian names stay in code, file contents and commit messages (as CLAUDE.md
  allows). Hooks, bodies and explanations are plain English; no Hindi or
  Hinglish words in the UI. The pack's labels ("What does the terminal
  show?") are English too.
- The commands are **bash**: Linux's terminal, Git Bash on Windows, and the
  Mac's zsh (the same for everything in this pack). Where they differ, a card
  says so in a `quirk` line ("On a Mac, `pwd` shows /Users/riya").

## How a card works

- A card's `code` is a short list of shell commands, one per line, exactly
  what you'd type. The stored code has **no `$`**; the app draws a `$ ` prompt
  in front of each line (from `"prompt": "$ "` in pack.json).
- Its output is what the terminal shows after those commands: normal output
  and error messages together, in the order they appear. Cards are written so
  it's obvious which command printed what: usually only the last command
  prints anything.
- **Starting point.** A card can start from a prepared state, e.g. "a repo with
  two commits on main and a branch called menu". The commands that build it
  are hidden; the card shows one line saying where you are instead:
  - `start`: the id of a shared setup in `setups/` (see below). pack.json
    lists each setup with the sentence the card shows (`says`).
  - `setup`: extra hidden commands for this card only, run after `start`.
    A card with a `setup` also has a `scene`: the one line it shows ("You're
    in chai-shop; menu.txt has two lines").
  - `files`: the same as in the Python pack: little text files that are there
    before the code runs, shown above the code as notes. For terminal cards
    that don't need a repo.
- Without any of these, a card starts in `~`, an empty home folder.
- `quirk`: one line on the card when Mac, Windows (Git Bash or PowerShell)
  or older Git versions behave differently. Already a field for SQL; the
  checker allows it for shell packs too.

## How every card is checked ("never wrong", even here)

The checker gets a new runner, `"runner": "shell"` (`scripts/termcheck.py`,
called from `verify_cards.py`, tested by `scripts/test_termcheck.py`).

**Where it runs.** Each card gets a fresh temporary folder holding a home
folder for Riya. `HOME` points there, so `~`, `cd` and `git config --global`
all stay inside it. The setup runs first, in a separate strict bash
(`bash -euo pipefail`: if any setup line fails, the card fails), and the
card's commands then start in the folder the setup ended in.

**How it runs.** The card's commands run in an interactive bash
(`bash --norc --noprofile -i -c`) inside a pseudo-terminal, as if typed into a
real terminal 80 characters wide. Without a terminal, `ls` prints one file per
line and bash words its errors differently ("bash: line 1: cd: …"), so a
plain pipe would show things a learner never sees. Fixed environment:
`LC_ALL=C.UTF-8`, `TZ=UTC`, `TERM=dumb` (no colours), `PAGER=cat` (no pager),
`GIT_EDITOR=true` (Git never waits in an editor: like saving and closing it
straight away).

**Git is pinned down.** A `.gitconfig` in the fresh home sets the name
(`Riya Sharma`), email (`riya@example.com`) and `init.defaultBranch main`. No
system config is read. Dates come from `GIT_AUTHOR_DATE` and
`GIT_COMMITTER_DATE`, starting 5 January 2026, 10:00 UTC, and each git command
runs one minute after the one before. Real commits happen one after another,
so `git log` order after a merge matches a learner's.

**What's compared.** The terminal's text, cleaned in four ways, must equal
`output` (syntax, order and bug cards) or `answer` (predict cards):

1. The temporary folder's path is swapped for nothing, so paths read
   `/home/riya/chai-shop`.
2. Git's progress lines ("Counting objects: 100% (3/3)", "Writing objects: …
   213.00 KiB/s") are removed: their speeds change every run and their wording
   changes between Git versions. Push, pull and clone cards say in their body
   that Git also shows a few progress lines.
3. Spaces at line ends go (Git pads `remote:` lines).
4. Every real object id in the card's repos (commits, files) is masked as
   `●●●●●●●`, the same length: `[main ●●●●●●●] Add menu`,
   `●●●●●●●..●●●●●●●  main -> main`. A learner's ids differ from ours, so the
   card shows that there's a code without promising which one. Body text can
   say "a code unique to your commit".

Also dropped: Git's "hint: Waiting for your editor to close the file..."
line, which a real terminal erases once the editor closes.

**Refusals.**

- **Hashes**: any 7–40 character run of hex digits (with at least one digit and
  one letter a–f) in output, options, answers or text. On top of that, the
  checker lists every object id in every repo the card made, and refuses any
  output containing a piece of one. That even catches a hash that happens to
  be all digits.
- Output that differs between two runs of the same card.
- Code with a `$` at the start of a line, blank lines, `\` line breaks or
  heredocs (each line is one command you type), or an editor (`nano`, `vim`).
- Anything that would reach outside the card's folder: `sudo`, absolute paths
  other than `/home/riya/…`, `rm` on `/`, `~` or `..`, URLs, `ssh`, `curl`,
  `wget`. Remotes are always local folders.
- Commands whose output depends on the machine: `whoami`, `date`, `ls -l`,
  `git --version`, `hostname`. Cards about these are quizzes.
- Colour codes or a leftover temporary path in output.

**Push and pull are real.** A shared setup makes a bare repo,
`~/server.git` (`git init --bare`), as the stand-in for GitHub. `git push`,
`git pull` and `git clone` run against it with no network. Cards call it
"a folder playing GitHub's part". Arjun is a second clone (`~/arjun/chai-shop`)
with his own name in its local config.

**Per type**, the same rules as the other packs:
- *predict*: the output must equal `answer`.
- *order*: no two neighbouring lines may swap and still print the same.
- *bug*: `fix` changes one line. The broken version prints `output`, often an
  error message, since a shell doesn't crash. The fix must print something
  different.
- *truefalse*: a hidden `proof` prints `True` or `False`
  (`[ -d .git ] && echo True || echo False`).

**Git versions.** CI checks with the newer Git on GitHub's runner; the checker
prints the version it used. If CI's Git words a message differently from what
a card says, the card follows the newer wording, since that's what a learner
installs today. A `quirk` covers wording that changed recently.

## Shared setups (`setups/`)

Each is a small bash script ending inside the project folder. pack.json lists
them as `{"id", "says"}`; the checker makes sure every listed setup exists and
runs. They're never shown to the reader.

| id | says (shown on the card) |
|---|---|
| `shop-folder` | A chai-shop folder with menu.txt and prices.txt (not a repo yet) |
| `shop-new-repo` | A brand-new repo; menu.txt isn't added yet |
| `shop-one-commit` | A repo with one commit: "Add menu" |
| `shop-two-commits` | A repo with two commits on main |
| `shop-menu-branch` | Two commits on main, and a branch called menu with one more |
| `shop-conflict` | main and menu both changed the first line of menu.txt |
| `shop-with-server` | Your repo, pushed to a server; you're up to date |
| `shop-team` | You and Arjun each have a copy of the shop, shared through a server |

New setups are added when a topic needs one, never per card. A card that
needs a small twist uses `start` plus a short `setup`.

## Card-type mix per topic

| Type | Share | Notes |
|---|---|---|
| predict (What does the terminal show?) | ~35% | 3–4 options, usually real output vs. near-misses and an error message |
| syntax (learn) | ~25% | One command, what it shows |
| quiz / true-false | ~15% | Concepts, what a message means, Mac/Windows differences |
| bug (spot the broken command) | ~12% | Wrong folder, missing quotes, `>` instead of `>>`, `commit` before `add` |
| order (put the commands in order) | ~10% | mkdir → cd → touch → ls; add → commit → push |
| try-it | 1 per topic | Last card: "open your terminal and type these" |

One arcade "boss" card near the end of each topic (level 2). Facts every 5
cards. Writing limits as in CLAUDE.md: code lines ≤ 34 characters, 1–5
commands (at most 7; try-it up to 12). Output of a predict card: at most ~8
lines, so the options stay small.

## Part 1: The terminal (topics 1–11)

| # | Topic (id) | Colours | Cards |
|---|---|---|---|
| 1 | Meet the terminal: `pwd` (`pwd`) | ink, mint, haldi | ~12 |
| 2 | `ls` (`ls`) | mint, cobalt, gulabi | ~10 |
| 3 | `cd` (`cd`) | haldi, neel, sindoor | ~10 |
| 4 | `mkdir` (`mkdir`) | peacock, gulabi, haldi | ~8 |
| 5 | `touch` (`touch`) | cobalt, mint, sindoor | ~7 |
| 6 | `cat` (`cat`) | gulabi, peacock, neel | ~8 |
| 7 | `echo` and `>` (`echo`) | sindoor, haldi, cobalt | ~11 |
| 8 | `cp` (`cp`) | neel, mint, gulabi | ~8 |
| 9 | `mv` (`mv`) | haldi, peacock, cobalt | ~8 |
| 10 | `rm`, safely (`rm`) | sindoor, ink, mint | ~10 |
| 11 | Paths, `..` and `~` (`paths`) | cobalt, gulabi, haldi | ~12 |

About **104 cards**.

### 1. Meet the terminal: `pwd` (~12)

| # | Idea | Fear or mistake it targets |
|---|---|---|
| 1 | A terminal is a window where you type commands instead of clicking | "It's for hackers" |
| 2 | The shell reads your command and runs it; bash is the usual one | |
| 3 | The `$` is the prompt: the terminal is ready. You don't type it | Typing `$ pwd` |
| 4 | Opening one: Terminal on a Mac, Git Bash on Windows, Terminal on Linux (quiz) | |
| 5 | `pwd`: where am I? `/home/riya` | |
| 6 | Your home folder (quirk: `/Users/riya` on a Mac) | |
| 7 | Commands are case-sensitive: `PWD` isn't `pwd` (bash: PWD: command not found) | |
| 8 | A typo gives "command not found", and nothing breaks | Fear of breaking the computer |
| 9 | ↑ brings back your last command; Ctrl+C stops one (quiz) | |
| 10 | A folder in the terminal is the same folder you see in Finder or Explorer | |

### 2. `ls` (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `ls` lists what's in the folder you're in | |
| 2 | An empty folder: `ls` prints nothing, and that's fine | Thinking it failed |
| 3 | `ls chai-shop` looks inside another folder without going there | |
| 4 | Options start with a dash: `ls -a` shows hidden files | |
| 5 | Hidden files start with a dot (`.gitconfig`; later `.git` and `.gitignore`) | |
| 6 | `ls -F` marks folders with a `/` | Mixing files and folders up |
| 7 | `ls missing` → "No such file or directory" | |
| 8 | Sorted A to Z | |

### 3. `cd` (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `cd chai-shop` moves you into a folder; `pwd` proves it | |
| 2 | `cd` prints nothing when it works | Expecting a message |
| 3 | `cd ..` goes up one folder (paths come back in topic 11) | |
| 4 | `cd` on its own takes you home | |
| 5 | `cd menu.txt` → "Not a directory" | Trying to cd into a file |
| 6 | Case matters: `cd Chai-shop` fails (quirk: a Mac's disk ignores case) | |
| 7 | Tab completes names (quiz) | Typing long names by hand |
| 8 | Order card: cd, pwd, ls in the right order | |

### 4. `mkdir` (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `mkdir chai-shop` makes a folder, then `ls` shows it | |
| 2 | Making one that exists → "File exists" | |
| 3 | Several at once: `mkdir menu bills` | |
| 4 | `mkdir -p shop/menu` makes the folders in between | "No such file or directory" without `-p` |
| 5 | A space makes two folders: `mkdir chai shop` | Spaces in names |
| 6 | mkdir doesn't move you in (order card: mkdir, cd, pwd) | |

### 5. `touch` (~7)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `touch menu.txt` makes an empty file | |
| 2 | Touching an existing file doesn't empty it (`cat` proves it) | Fear of wiping it |
| 3 | `.txt` is just part of the name | |
| 4 | Several files in one go | |
| 5 | `touch` into a folder that isn't there fails | |

### 6. `cat` (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `cat menu.txt` shows what's in a file | |
| 2 | An empty file shows nothing | |
| 3 | A missing file → "No such file or directory" | |
| 4 | `cat` on a folder → "Is a directory" | |
| 5 | Two files at once are glued together (cat = concatenate) | |
| 6 | cat only reads; it never changes the file (true/false) | |

### 7. `echo` and `>` (~11)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `echo hello` prints its words back | |
| 2 | Quotes keep the spaces you typed: `echo "chai   samosa"` | |
| 3 | `>` sends the output into a file instead of the screen | |
| 4 | `>` makes the file if it isn't there | |
| 5 | **`>` replaces everything in the file** | The classic wipe-out (bug cards) |
| 6 | `>>` adds a line to the end | |
| 7 | echo → cat round trips (predict cards) | |
| 8 | Order card: build a 3-line menu with `>` then `>>` | |

### 8. `cp` (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `cp menu.txt backup.txt` makes a copy | |
| 2 | Copy into a folder: `cp menu.txt old/` | |
| 3 | Copying over a file replaces it, with no question asked | |
| 4 | A folder needs `-r` ("-r not specified; omitting directory") | |
| 5 | The copy is separate: change one, the other stays | |

### 9. `mv` (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `mv menu.txt old/` moves a file | |
| 2 | Renaming is moving to a new name | Looking for a "rename" command |
| 3 | mv replaces a file with the same name, silently | |
| 4 | Folders move without `-r` | |
| 5 | After a move, the old name is gone (`ls` both places) | |

### 10. `rm`, safely (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `rm notes.txt` deletes a file | |
| 2 | **No recycle bin: rm is for ever** (safety card) | |
| 3 | A folder needs `-r` ("Is a directory") | |
| 4 | `rmdir` only removes empty folders | |
| 5 | `rm -i` asks first (with typed `y`) | |
| 6 | **Read the command twice before `rm -r`; run `ls` first** (safety card, quiz on what `rm -rf` means) | |
| 7 | A space in `rm old notes.txt` deletes two things | |
| 8 | `rm` on a missing file → "No such file or directory", and nothing else happens | |

The checker refuses `rm` on `/`, `~` or `..`, so no card ever shows one, even as a "don't do this".

### 11. Paths, `..` and `~` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A path is the address of a file: folders joined with `/` | |
| 2 | Absolute paths start at `/` (`/home/riya/chai-shop`); relative ones start where you are | |
| 3 | `..` is the folder above; `../..` two above | |
| 4 | `.` is the folder you're in (`cp ../menu.txt .`) | |
| 5 | `~` is your home: `cd ~/chai-shop` from anywhere | |
| 6 | `ls ..`, `cat ../notes.txt`: paths work in every command | |
| 7 | Quotes for names with spaces: `cd "my shop"` | |
| 8 | Windows paths (`C:\Users\riya`) vs Git Bash's `/c/Users/riya` (quiz) | |
| 9 | Boss card: where are you after five `cd`s? (arcade) | |

## Part 2: Git (topics 12–26)

| # | Topic (id) | Colours | Cards |
|---|---|---|---|
| 12 | Why Git (`why`) | ink, haldi, gulabi | ~10 |
| 13 | `git init` (`init`) | mint, sindoor, cobalt | ~12 |
| 14 | `git status` (`status`) | haldi, peacock, gulabi | ~14 |
| 15 | `git add` (`add`) | cobalt, gulabi, mint | ~14 |
| 16 | `git commit` (`commit`) | sindoor, neel, haldi | ~16 |
| 17 | `git log` (`log`) | peacock, haldi, cobalt | ~12 |
| 18 | `git diff` (`diff`) | gulabi, mint, neel | ~12 |
| 19 | `.gitignore` (`ignore`) | neel, haldi, sindoor | ~12 |
| 20 | Branches (`branches`) | mint, gulabi, cobalt | ~16 |
| 21 | `git merge` (`merge`) | cobalt, sindoor, mint | ~14 |
| 22 | Merge conflicts (`conflicts`) | sindoor, haldi, neel | ~16 |
| 23 | `restore` and undoing (`undo`) | peacock, gulabi, haldi | ~16 |
| 24 | Remotes: `push`, `pull`, `clone` (`remotes`) | neel, mint, gulabi | ~22 |
| 25 | Pull requests (`prs`) | haldi, cobalt, peacock | ~10 |
| 26 | A team day (`teamday`, a series) | gulabi, ink, mint | 8 |

About **214 cards**.

### 12. Why Git (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `menu_final_v2_REAL_final.txt`: the problem Git solves | |
| 2 | Git takes snapshots of your project, called commits, each with a message | |
| 3 | You can go back to any snapshot | |
| 4 | Teams use it to work on the same files without overwriting each other | |
| 5 | **Git isn't GitHub**: Git is the program on your computer, GitHub a website that keeps copies | The #1 confusion |
| 6 | Git works offline (true/false) | |
| 7 | Is it installed? Type `git --version` (quiz: the number varies) | |

### 13. `git init` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | First time only: `git config --global user.name` and `user.email` | Commits with no name |
| 2 | `git config user.name` reads it back | |
| 3 | `git init` turns a folder into a repo ("Initialized empty Git repository in …") | |
| 4 | A repo is a folder Git watches; the history lives in a hidden `.git` (`ls -a`) | |
| 5 | Delete `.git` and the history is gone (true/false) | |
| 6 | `git status` outside a repo → "not a git repository" | Running git in the wrong folder |
| 7 | Don't `git init` your whole home folder (quiz) | |
| 8 | `init.defaultBranch main` (quirk: older setups say master) | |
| 9 | Order card: mkdir, cd, git init | |

### 14. `git status` (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git status` is the question you'll ask most: what's going on? | |
| 2 | A new repo: "No commits yet", "nothing to commit" | |
| 3 | Untracked files: Git sees them but isn't keeping them | |
| 4 | After `add`: "Changes to be committed" | |
| 5 | After an edit: "Changes not staged for commit", "modified:" | |
| 6 | "nothing to commit, working tree clean" | |
| 7 | Git's hints in brackets tell you the next command | Ignoring the hints |
| 8 | `git status --short`: `??`, `A `, ` M` (level 2) | |

### 15. `git add` (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | The staging area: packing a box before you post it | |
| 2 | `git add menu.txt`, then status | |
| 3 | add prints nothing when it works | |
| 4 | `git add .` adds everything here | Adding files you didn't mean to |
| 5 | A typo → "pathspec 'menu.tx' did not match any files" | |
| 6 | Edit after add: the file is both staged and modified | |
| 7 | Git doesn't keep empty folders (true/false with proof) | |
| 8 | `git add` doesn't save anything for ever yet; commit does | |

### 16. `git commit` (~16)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git commit -m "Add menu"` saves a snapshot | |
| 2 | Reading its output: branch, message, "1 file changed, 1 insertion(+)" | |
| 3 | Commit without add → "no changes added to commit" | |
| 4 | Nothing changed → "nothing to commit, working tree clean" | |
| 5 | Good messages: short, say what changed ("Add samosa price") | "fixed stuff" |
| 6 | Forgot `-m`? An editor opens: how to get out (quiz: `:wq` in vim) | Panic in vim |
| 7 | Missing quotes: `git commit -m Add menu` (bug) | |
| 8 | `git commit -am` takes tracked files only; a new file is left out (bug) | |
| 9 | Order card: edit, add, commit, status | |

### 17. `git log` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git log --format=%s`: one line per commit message | |
| 2 | Newest first | Reading it upside down |
| 3 | `-2`: only the last two | |
| 4 | `--format="%an: %s"`: who did what | |
| 5 | The full `git log` tour: commit id (masked), Author, Date, message; your dates and ids will be your own | |
| 6 | Every commit has a unique id; yours will differ from anyone's (quiz) | |
| 7 | `git log -- menu.txt`: only commits that touched a file | |

### 18. `git diff` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git diff` shows what changed since the last add/commit | |
| 2 | `+` lines added, `-` lines removed | |
| 3 | A changed line shows as one `-` and one `+` | Expecting "changed" |
| 4 | After `git add`, plain `git diff` is empty | "My changes vanished!" |
| 5 | `git diff --staged` shows what's about to be committed | |
| 6 | Diff before every commit (habit card) | |

### 19. `.gitignore` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A `.gitignore` file lists names Git should pretend not to see | |
| 2 | **Secrets never go in a repo**: ignore `.env`, passwords, keys | Leaking keys on GitHub |
| 3 | Patterns: `*.log`, a folder `bills/` | |
| 4 | `#` lines are comments | |
| 5 | Already-committed files aren't ignored; `git rm --cached` (level 2) | |
| 6 | `.gitignore` itself is committed | |

### 20. Branches (~16)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A branch is a separate line of work; `main` is the first | |
| 2 | `git branch` lists them; `*` marks yours | |
| 3 | `git branch menu` makes one but doesn't move you | |
| 4 | `git switch menu` moves you; `git switch -c` makes and moves | |
| 5 | Commits on menu don't touch main (cat the file on each) | |
| 6 | Uncommitted changes come along when you switch | |
| 7 | `git branch -d`, and the "not fully merged" refusal | |
| 8 | `git checkout` is the older command you'll see in tutorials (quiz) | |
| 9 | `git log --oneline --graph --all` to see the branches | |

### 21. `git merge` (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Merging brings a branch's commits into yours | |
| 2 | Switch to the branch that receives first | Merging the wrong way round |
| 3 | Fast-forward: main just moves ahead | |
| 4 | A real merge makes a merge commit (Git opens an editor for its message; saving accepts it) | |
| 5 | "Already up to date." | |
| 6 | After merging, delete the branch | |
| 7 | Order card: switch, merge, branch -d | |

### 22. Merge conflicts (~16)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Two branches changed the same line: Git asks you to choose | "Git is broken" |
| 2 | The message: "CONFLICT (content): Merge conflict in menu.txt" | |
| 3 | **The markers**: `<<<<<<< HEAD`, `=======`, `>>>>>>> menu` (cat the file) | |
| 4 | Top half is yours (HEAD), bottom half theirs | |
| 5 | `git status`: "both modified" | |
| 6 | Fix: write the file you want, remove the markers, add, commit | |
| 7 | Keep both, keep one, or write something new (predict cards) | |
| 8 | `git merge --abort` goes back to before | |
| 9 | Committing with the markers still in (bug) | |
| 10 | Different lines in the same file merge cleanly (true/false with proof) | |

### 23. `restore` and undoing (~16)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git restore menu.txt` throws away your edits (they're gone) | |
| 2 | Bring back a deleted file with `git restore` | |
| 3 | `git restore --staged` un-adds a file | |
| 4 | `git commit --amend -m` fixes the last message | |
| 5 | `git revert HEAD`: a new commit that undoes the last one, safe to share | |
| 6 | `git reset --soft HEAD~1`: take back an unshared commit (level 2) | |
| 7 | Which undo for which mistake (quiz) | |
| 8 | Git almost never loses a commit; uncommitted work it can (true/false) | |

### 24. Remotes: `push`, `pull`, `clone` (~22)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A remote is another copy of the repo, usually on GitHub | |
| 2 | Our stand-in: a folder playing GitHub (`git init --bare ~/server.git`) | |
| 3 | `git remote add origin ../server.git`; `git remote -v` | |
| 4 | `git push -u origin main` (and what `-u` remembers) | |
| 5 | "Your branch is ahead of 'origin/main' by 1 commit" | |
| 6 | `git clone` makes your own copy ("Cloning into 'chai-shop'...") | |
| 7 | `git pull` brings in a teammate's commits | |
| 8 | Push refused: someone pushed first ("rejected … fetch first") | |
| 9 | Pull, then push again | |
| 10 | "Need to specify how to reconcile divergent branches" and `pull.rebase false` | Long scary hint |
| 11 | Push a branch: `git push -u origin menu` | |
| 12 | Commit is local, push is shared (true/false) | |

### 25. Pull requests (~10, concept cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A pull request asks your team to merge your branch, on GitHub | |
| 2 | Pull requests are a GitHub feature, not a Git command (GitLab calls them merge requests) | |
| 3 | The Git half you do yourself: branch, commit, push the branch | |
| 4 | Reviews: teammates comment on lines before merging | |
| 5 | Checks (CI) run tests on every pull request | |
| 6 | Small pull requests get reviewed faster | |
| 7 | Forks: your own copy of someone else's repo (light) | |

### 26. A team day (series, 8 parts)

**"A day on the chai-shop team"**, starting from `shop-team`: Riya and Arjun
share a repo through the server.

1. Morning: `git pull` to start fresh
2. `git switch -c lassi` for today's job
3. Add a line, `git add`, `git commit`
4. `git push -u origin lassi`, then a pull request (concept)
5. Meanwhile Arjun changed the same line on main and pushed
6. Bring main into the branch: the conflict, the markers
7. Fix, add, commit, push: the pull request is ready to merge
8. Try-it: the whole day as one list of commands (up to 12 lines)

## Stage 2 (topics 27–44)

Stage 1 gets a beginner from "never opened a terminal" to a pull request.
Stage 2 is what they reach for next: the terminal's power tools (find a line,
count things, chain commands, write a tiny script), and the Git a working
day really uses (stash, looking back, tags, fetch, rebase, good habits, and a
first contribution to someone else's project). Same rules, same chai shop.

New shared setup: **`shop-orders`**: `~/chai-shop` (not a repo) holding
`menu.txt` (chai, samosa, vada pav, lassi), `prices.txt` (`chai 15`,
`samosa 20`, `vada pav 25`, `lassi 40`), and `orders.txt`, a day's eight
orders with repeats (chai ×4, samosa ×2, lassi, vada pav). Later waves add
Git setups as they need them.

## Part 3: Terminal power tools (topics 27–36)

### 27. `head`, `tail`, `wc` (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `head -3 orders.txt`: the first lines only | |
| 2 | `tail -2`: the last lines (where new lines of a log land) | |
| 3 | `head` with no number shows 10 lines | Expecting 1 |
| 4 | `wc -l` counts lines; `wc` alone gives lines, words, characters | Reading the three numbers |
| 5 | A missing last newline: `wc -l` counts newlines (light, level 2) | |

### 28. Wildcards: `*` and `?` (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `ls *.txt`: `*` stands for "any characters" | |
| 2 | The shell expands it before the command runs (`echo *.txt`) | Thinking ls does it |
| 3 | `?` is exactly one character (`ls day?.log`) | |
| 4 | No match: bash passes `*.csv` along as is (`cannot access '*.csv'`); zsh refuses (quirk) | |
| 5 | `cp *.txt backup/`, `rm *.log`: wildcards with other commands, and why to `ls` the pattern first | Deleting more than meant |
| 6 | Quotes stop the expansion (`echo "*.txt"`) | |

### 29. `grep` (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `grep chai orders.txt` prints the matching lines | |
| 2 | Matches anywhere in the line (`grep pav` finds `vada pav`) | |
| 3 | Case matters; `-i` ignores it | `grep Chai` finds nothing |
| 4 | `-c` counts matching lines | |
| 5 | `-v` keeps the lines that don't match | |
| 6 | Several files: each line starts with its file name | |
| 7 | No match prints nothing (and `-c` says 0) | |
| 8 | Quotes for a phrase with a space (`grep "vada pav"`) | Two words read as a file |
| 9 | `grep -n` adds line numbers | |

### 30. Pipes `|` (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `\|` sends one command's output into the next | |
| 2 | `grep chai orders.txt \| wc -l` | |
| 3 | `cat orders.txt \| head -3` vs `head -3 orders.txt` (same) | |
| 4 | Three in a row: `grep … \| grep -v … \| wc -l` | |
| 5 | `\|` vs `>`: pipe to a command, `>` to a file | `grep chai > wc` makes a file called wc |
| 6 | Output read left to right; each step only sees the last one's output | |

### 31. `sort` and `uniq` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `sort` puts lines in A to Z order; `-r` reverses | |
| 2 | Numbers sort as text: `10` before `9`; `-n` fixes it | |
| 3 | `uniq` only drops repeats that sit next to each other | `uniq` without `sort` |
| 4 | `sort \| uniq -c`: count each item | |
| 5 | `sort \| uniq -c \| sort -rn \| head -1`: the best seller | |
| 6 | `sort -o` / `> sorted.txt`, never `> orders.txt` (empties it first) | Sorting into the same file |

### 32. Output and errors: `2>` (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Errors go to a separate stream: `>` doesn't catch them | The error still shows |
| 2 | `2> errors.txt` catches only errors | |
| 3 | `> out.txt 2>&1` catches both (light) | |
| 4 | Exit status: `echo $?` is 0 for success, other numbers for failure | |
| 5 | `&&` runs the next command only if this one worked | |

### 33. `find` (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `find . -name "*.txt" \| sort` searches every folder below | |
| 2 | Quote the pattern, or the shell expands it first | Unquoted `*.txt` |
| 3 | `-type d` / `-type f` | |
| 4 | Why the cards add `\| sort`: find lists files in the disk's own order | |

### 34. Scripts (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A script is a file of commands; `bash open.sh` runs them in order | |
| 2 | `./open.sh` without permission: "Permission denied" | |
| 3 | `chmod +x` makes it runnable | |
| 4 | Why `./`: the terminal only looks in certain folders for commands | `open.sh: command not found` |
| 5 | The first line `#!/bin/bash` (and single quotes, since `!` is special) | |
| 6 | A variable: `shop=chai-shop`, `echo $shop`; no spaces around `=` | `shop = chai-shop` |
| 7 | Single quotes keep `$shop` as text; double quotes fill it in | |
| 8 | `$1`: the first word after the script's name | |

### 35. Shortcuts and help (~8, mostly concept)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Tab completes names; press twice to see choices | Typing every letter |
| 2 | Up arrow brings back the last command; `history` lists them | |
| 3 | Ctrl+C stops a command that hangs (`cat` with no file waits for typing) | Closing the window |
| 4 | `--help` and `man` (q to quit) | Stuck in `man` |
| 5 | Ctrl+L or `clear`; `exit` closes the shell | |

### 36. The order report (series, 6 parts)

**"Count the day's orders"**, starting from `shop-orders`: Riya turns
`orders.txt` into a best-sellers report, one tool per part.

1. `wc -l orders.txt`: how many orders today?
2. `grep -c chai`: how many chai?
3. `sort orders.txt`: the same items side by side
4. `sort | uniq -c`: a count for each item
5. `… | sort -rn | head -3`: the top three
6. Try-it: `report.sh`, the whole pipeline in a script, run with `bash`

## Part 4: Git, day to day (topics 37–44)

### 37. `git stash` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Half-done work, an urgent fix: `git stash` puts edits aside, folder clean | |
| 2 | `git stash pop` brings them back | |
| 3 | `git stash list` | |
| 4 | Switch is refused with uncommitted edits; stash, switch, come back | |
| 5 | Untracked files aren't stashed (`-u` takes them too) | New file left behind |
| 6 | Stash isn't a commit: it's easy to forget (truefalse) | |

### 38. Looking back: `show`, `log -p`, `blame` (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git show` the last commit: message plus diff | |
| 2 | `git show HEAD~1` | |
| 3 | `git log -p -- menu.txt`: every change to one file | |
| 4 | `git log --author=Arjun` | |
| 5 | `git blame menu.txt`: who last changed each line (not to blame people) | |
| 6 | `git log -S lassi`: when did this word appear? (level 2) | |

### 39. Tags (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git tag v1.0` names a commit for good ("version 1") | |
| 2 | `git tag` lists them; `git log --oneline` shows `tag: v1.0` | |
| 3 | Tags aren't pushed by default: `git push origin v1.0` | Missing on the server |
| 4 | Version numbers: what `1.2.3` means (light) | |

### 40. `git fetch` and remote branches (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git fetch` downloads news without touching your files | |
| 2 | Then `git status` knows: "behind 'origin/main' by 1 commit" | |
| 3 | pull = fetch + merge | |
| 4 | `git log main..origin/main --oneline`: what's new over there (level 2) | |
| 5 | Switching to a teammate's branch: `git switch menu` makes it from `origin/menu` | |
| 6 | Deleting a pushed branch: `git push origin --delete menu` | |

### 41. Rebase, gently (~12, level 2)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Rebase replays your commits on top of the newest main: a straight line | |
| 2 | `git rebase main` on a branch; the graph before and after | |
| 3 | `git pull --rebase` (or `pull.rebase true`) | |
| 4 | A rebase conflict: fix, `git add`, `git rebase --continue`; `--abort` | `git commit` mid-rebase |
| 5 | Rebase makes new commits: never rebase what others already have | Rebasing shared main |
| 6 | Merge or rebase? Both are fine; teams pick one (quiz) | |

### 42. Good habits (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A commit message says what and why, in the present tense ("Add lassi") | "stuff", "fix" |
| 2 | One change per commit | A whole day in one commit |
| 3 | `git add -p` (concept: it asks about each change, so not runnable here) | |
| 4 | `README.md`: the first page anyone reads | |
| 5 | Commit before you experiment; branch for anything risky | |
| 6 | Pull before you start, push before you stop | |

### 43. GitHub around Git (~10, concept)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Signing in from the terminal: a token or an SSH key, never your password | Pasting a password |
| 2 | Public vs private repos | Secrets in a public repo |
| 3 | Issues: the to-do list beside the code | |
| 4 | Forks and "upstream": your copy and the original | |
| 5 | Open-source etiquette: read CONTRIBUTING, start small | |

### 44. Your first contribution (series, 8 parts)

**"A fix for someone else's project"**: two bare repos play GitHub, the
project (`upstream.git`) and Riya's fork (`fork.git`).

1. Clone your fork; `git remote -v`
2. `git remote add upstream ../upstream.git`
3. `git switch -c fix-typo`, fix, commit
4. `git push -u origin fix-typo`, then the pull request (in words)
5. The project moved on: `git fetch upstream`
6. `git rebase upstream/main`
7. `git push --force-with-lease`: why your own branch may be pushed with force, and only that
8. Try-it: the whole flow on two practice servers (up to 12 lines)

## Stage 3 (topics 45–60, planned)

Stage 2 left a learner able to use the terminal's tools and Git's working
day. Stage 3 is the step to *automating* and *rescuing*: scripts that loop and
decide, the text tools that clean data, the environment and permissions
behind "command not found" and "Permission denied", and the Git that gets you
out of trouble (a lost commit, a bug nobody can place) or keeps you out of it
(hooks, aliases). Same rules, same chai shop, mostly level 2.

Checked in the checker before planning (Git 2.56.1, bash 5, GNU coreutils):
`for`, `if`, `while`, `$((n+1))`, `sed 's/a/b/'`, `cut`, `tr`, `xargs`, `tar`,
`diff`, `alias`, `export`, `git reflog`, `git cherry-pick`, `git bisect run`
all run and print the same every time. Things that don't, and how cards
handle them:

- `ls -l` prints the checker's user (`nobody nogroup`) and today's date:
  cards show only the permission letters, `ls -l menu.txt | cut -c1-10`
  (`-rw-r--r--`), which reads the same on a Mac.
- `stat` and `sed -i` differ on a Mac: never typed on a card.
- `echo $PATH` shows the checker's own folders: `$PATH` is taught with
  quizzes; `type cd` (a builtin) runs, `type ls` doesn't (its folder varies).
- Background jobs race (`sleep 30 &`, `jobs`, `kill %1` print in a different
  order from run to run): processes are concept cards, and `ps`/`top` stay
  banned in code.
- `.bashrc` isn't read by the checker (`--norc`): aliases are shown typed in,
  and `.bashrc` is explained in bodies.
- `!` in `sh -c "! grep …"` trips the history-bang lint: a bisect test lives
  in a small script file instead.

Checker work before wave 10: refuse `ls -l` without `| cut`, `sed -i`,
`stat`, and `$PATH` in typed code (with tests), like the `find | sort` rule.

New shared setups: **`shop-week`**: `~/chai-shop` (not a repo) with
`mon.txt`, `tue.txt`, `wed.txt` (each a day's orders, a few lines, one
deliberate difference between tue and wed) plus `menu.txt` and `prices.txt`;
for loops over files, `diff` and `tar`. **`shop-history`**: a repo with about
eight commits on main, one of which (the fifth) quietly sets samosa to 200 in
`prices.txt`; for `reflog`, `cherry-pick` and `bisect`.

## Part 5: Scripts that think (topics 45–53)

### 45. `for` loops (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `for item in chai lassi; do echo "$item"; done`: do, done, the loop variable | Forgetting `do` or `done` |
| 2 | `for f in *.txt`: one turn per file (wildcards from topic 28) | Quoting `"*.txt"` (one turn, no files) |
| 3 | Doing two things per turn (`wc -l "$f"`, `echo`) | |
| 4 | Loops in scripts across several lines; indent for people, not bash | |
| 5 | `$f` vs `"$f"`: names with spaces (`vada pav.txt`) | Unquoted name splits in two |

### 46. `if` and tests (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `if [ -f menu.txt ]; then … fi` | Missing spaces inside `[ ]` |
| 2 | `else`, `elif` | |
| 3 | `[ "$a" = "$b" ]` for words, `-gt`/`-lt` for numbers | `>` making a file |
| 4 | `if grep -q lassi menu.txt`: any command's exit status is the test (topic 32's `$?`) | |
| 5 | `!` and `&&`/`\|\|` inside tests (lint-safe forms only) | |
| 6 | A script that checks `$1` was given (`[ -z "$1" ]`) | |

### 47. `while`, `read` and counting (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `while [ $n -gt 0 ]` with `n=$((n-1))` | A loop that never ends (Ctrl+C) |
| 2 | `$(( ))` arithmetic: `total=$((total + price))` | `total=total+1` storing text |
| 3 | `while read line; do …; done < orders.txt`: a file, line by line | |
| 4 | `$(command)`: a command's output in a variable | |

### 48. Text tools: `cut`, `tr`, `sed` (~14)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `cut -d" " -f2 prices.txt`: one column | `vada pav 25` gives `pav` |
| 2 | `cut -c1-3`: characters | |
| 3 | `tr a-z A-Z`, `tr -d`: swap or drop characters (reads input, not files) | `tr a-z A-Z menu.txt` |
| 4 | `sed 's/chai/tea/'`: first match per line; `g` for all | Missing `g` |
| 5 | `sed` prints a changed copy; the file stays as it was (save with `>` to a new name) | `> same-file` empties it |
| 6 | `xargs`: turn lines into arguments (`… \| xargs echo`, light) | |

### 49. `diff` and `tar` (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `diff tue.txt wed.txt`: `<`, `>`, and `3c3` | Reading `<` as "less" |
| 2 | No output means the same; `$?` 0 or 1 | |
| 3 | `tar czf backup.tar.gz *.txt`: one file holding many | Mixing up the name order |
| 4 | `tar tzf` lists, `tar xzf` unpacks (into the current folder) | |
| 5 | `.tar.gz` vs `.zip` (concept; Git Bash has `tar`) | |

### 50. The environment (~12)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `$HOME`, `$USER`: variables the shell made for you | |
| 2 | `export`: a variable child programs can see (`bash -c 'echo $SHOP'`) | Unexported, it's blank |
| 3 | `$PATH` (concept): where commands are looked up; "command not found" | |
| 4 | `type cd` vs a program (concept for program paths) | |
| 5 | `alias ll='ls -a'` and `unalias`; `.bashrc`/`.zshrc` keep them (concept) | Alias on the same line as its use |
| 6 | Environment variables for secrets (`TOKEN` in `.env`, topic 43) | |

### 51. Permissions (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Reading `-rw-r--r--`: type, then owner/group/others, r w x | |
| 2 | `chmod +x` (topic 34) as `u+x`; `chmod go-r` | |
| 3 | `chmod 600 .env`: only you can read a secret (numbers, light) | 777 "to make it work" |
| 4 | Folders need `x` to be entered | |
| 5 | `[ -x open.sh ]`, `[ -r ]` tests | |

### 52. Programs that run (~8, mostly concept)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A running program is a process; Ctrl+C asks it to stop (topic 1) | |
| 2 | `&` runs in the background; `jobs`, `fg` | |
| 3 | `kill %1`, `kill` with a number from `ps` | `kill -9` first |
| 4 | `top` (or Task Manager / Activity Monitor) | |

### 53. The nightly tidy-up (series, 6 parts)

**"Close up the shop"**, from `shop-week`: Riya writes `close.sh`, one part
at a time. 1 a `for` loop counting each day's orders; 2 `if` skips an empty
day; 3 `cut`/`sed` turn `prices.txt` into a neat price list; 4 `tar` packs
the week into `week.tar.gz`; 5 `chmod +x` and `./close.sh`, with a check that
`$1` was given; 6 try-it: the whole script (≤ 12 lines).

## Part 6: Git rescue and power tools (topics 54–60)

### 54. `git reflog`: nothing is really lost (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | The reflog lists every place HEAD has been (`HEAD@{1}`) | |
| 2 | After `reset --hard HEAD~1`: find the commit, `git reset --hard HEAD@{1}` | Thinking it's gone |
| 3 | A deleted branch: `git branch -D`, then `git branch menu HEAD@{n}` | |
| 4 | Only commits: uncommitted work never reached the reflog | "reflog saves everything" |
| 5 | It's local and expires (about 90 days; 30 for unreachable) | |

### 55. `git cherry-pick` (~9)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Copy one commit onto your branch (`git cherry-pick menu`) | Merging a whole branch for one fix |
| 2 | It's a new commit (new id; `Date:` line shows the original time) | |
| 3 | A cherry-pick conflict: fix, add, `--continue` (like rebase) | `git commit` |
| 4 | `--abort` | |

### 56. Tidying commits before you push (~10)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Forgot a file: `git add`, `git commit --amend --no-edit` | A "forgot file" commit |
| 2 | `git reset --soft HEAD~2` then one commit: squash two by hand | |
| 3 | `git rebase -i` (concept: an editor lists your commits; pick, squash, reword, drop) | Using it on pushed work |
| 4 | `git commit --fixup` and `--autosquash` (concept, light) | |
| 5 | Only before you push (topic 41's rule) | |

### 57. `git bisect`: find the commit that broke it (~9)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Halving: good, bad, test the middle | Checking every commit |
| 2 | `git bisect start`, `bad`, `good HEAD~7`, then answer good/bad | |
| 3 | `git bisect reset`: back where you started | Staying mid-bisect |
| 4 | `git bisect run ./check.sh`: a script answers for you (exit 0 good, 1 bad) | |

### 58. Hooks (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `.git/hooks/pre-commit`: a script Git runs before each commit | |
| 2 | Exit 1 stops the commit (refuse `TODO`, or a file named `.env`) | Forgetting `chmod +x` (the hook silently doesn't run) |
| 3 | `git commit --no-verify` skips it (and why not to) | |
| 4 | Hooks aren't pushed: each clone has its own (concept; tools like pre-commit) | |

### 59. Git config and aliases (~8)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `git config user.name` reads a setting; `--global` vs this repo | |
| 2 | `git config --global alias.st status`, then `git st` | |
| 3 | A log alias: `alias.lg "log --oneline --graph --all"` | |
| 4 | `core.editor` (concept: pick nano or VS Code) | Stuck in vim |

### 60. Who broke the prices? (series, 6 parts)

From `shop-history`: samosa costs 200 and nobody knows why. 1 `git log -S
200` finds nothing useful (the change hid in a big commit); 2 `git bisect`
with a check script finds the commit; 3 `git show` reads it; 4 `git revert`
undoes just that commit; 5 a `pre-commit` hook refuses a price over 100; 6
try-it: bisect and hook on a practice repo (≤ 12 lines).

## Facts (sprinkled every 5 cards)

Only well-documented facts. Writers check each against a solid source before
writing it; anything that can't be confirmed is dropped.

**The story** (`history`, zine mood):

- April 2005: Linus Torvalds starts writing Git after the Linux kernel loses
  free use of BitKeeper. It's managing its own code within days.
- Git's first commit message: "Initial revision of 'git', the information
  manager from hell".
- The name: British slang for an unpleasant person; Linus joked he names
  projects after himself. The README calls it "the stupid content tracker".
- July 2005: Junio Hamano takes over as Git's maintainer, and still is.
- Mercurial started the same month, for the same reason.
- 2008: GitHub launches; Microsoft buys it in 2018 for $7.5 billion.
- 2020: Git 2.28 adds `init.defaultBranch`; GitHub's new repos start on `main`.
- 1969–71: Ken Thompson and Dennis Ritchie build Unix at Bell Labs; `ls`,
  `cat`, `cp`, `mv` and `rm` date from its first edition.
- 1989: Brian Fox writes bash, the "Bourne-Again SHell", a pun on Stephen
  Bourne's `sh`.
- `~` means home because of the ADM-3A terminal, whose `~` key also said HOME.
- "tty", a terminal's old name, comes from teletypewriter.

**Git in the wild** (`world`):

- Most developers use Git (more than 9 in 10 in Stack Overflow's surveys).
- 2017: Microsoft moves Windows into Git, then the biggest Git repo there was
  (about 300 GB).
- GitHub passed 100 million developers in 2023.
- 2020: GitHub's Arctic Code Vault stores public repos on film in a mine in
  Svalbard, Norway.
- Since 2019 a Mac's default shell has been zsh, not bash.
- `git help` and `man ls` open the manual for any command.

About **40 facts**.

**Stage 3 ideas** (check each first): the `for` loop and `sh` (Bourne, 1979);
`sed` (Lee McMahon, 1974) and its name, "stream editor"; `tar` from "tape
archive"; why `chmod` numbers are octal; Unix time and the year 2038;
`kill` sending signals (SIGTERM, SIGKILL) and where Ctrl+C fits; `git
bisect`'s origins; hooks in the Linux and Git projects; `.bashrc`'s "rc"
from "run commands" (CTSS's RUNCOM).

## Totals

Stage 1 (written): 126 terminal + 229 Git + 39 facts = **394 cards**.
Stage 2 (written): 124 terminal + 103 Git + 24 facts = **251 cards**,
so the pack has **645 cards**.
Stage 3 (planned): ~94 terminal + ~60 Git + ~24 facts ≈ 180, so the pack
grows to about **825 cards**.

## Waves

| Wave | What | Cards (approx.) |
|---|---|---|
| 0 | Shell runner in the checker (`termcheck.py` + tests), pack skeleton (pack.json, index.ts, setups) | 0 |
| 1 | Terminal 1–6: pwd, ls, cd, mkdir, touch, cat | 55 + 10 facts |
| 2 | Terminal 7–11: echo, cp, mv, rm, paths | 49 + 10 facts |
| 3 | Git 12–17: why, init, status, add, commit, log | 78 + 8 facts |
| 4 | Git 18–22: diff, .gitignore, branches, merge, conflicts | 70 + 6 facts |
| 5 | Git 23–26: undo, remotes, pull requests, the team day | 56 + 6 facts |
| 6 | Terminal 27–31: head/tail/wc, wildcards, grep, pipes, sort/uniq | ~60 + 6 facts |
| 7 | Terminal 32–36: errors and `2>`, find, scripts, shortcuts, the order report | ~45 + 6 facts |
| 8 | Git 37–41: stash, looking back, tags, fetch, rebase | ~54 + 6 facts |
| 9 | Git 42–44: good habits, GitHub, the first contribution | ~28 + 6 facts |
| 10 | Checker lints for stage 3; setup `shop-week`; terminal 45–49: for, if, while, cut/tr/sed, diff/tar (written: 68 + 6 facts) | ~58 + 6 facts |
| 11 | Terminal 50–53: environment, permissions, processes, the tidy-up series (written: 44 + 6 facts) | ~36 + 6 facts |
| 12 | Setup `shop-history`; Git 54–57: reflog, cherry-pick, tidying commits, bisect (written: 49 + 6 facts) | ~38 + 6 facts |
| 13 | Git 58–60: hooks, config and aliases, the broken-prices series | ~22 + 6 facts |

Each wave, as in the other packs: one writer per topic, each editing only its
own card file (`cards/NN-topic.json`, ids `git-<topic>-NNN`); every card
reviewed; one commit per topic; `python3 scripts/verify_cards.py --pack git`
clean; push only when CI's checks would pass.

## Open questions for Aayush

1. **Hashes.** *Decided: mask them.* They show up in more than `git log`. `git commit` prints
   `[main 7e89b22] Add menu`; push and pull print `7e89b22..b3319a9  main ->
   main`; a fast-forward merge prints `Updating ac49bde..3495923`; `git diff`
   prints `index d25ef14..6e5ebcd`. Under your rule (refuse every hash), those
   cards add `-q`, use `--format=%s`, or show the next command's output, so a
   learner never sees what a commit or push prints until they try it.
   **Alternative:** the checker swaps each real object id it finds for
   `●●●●●●●` (`[main ●●●●●●●] Add menu`). The app draws that as a chip:
   "a code unique to your commit". Any other hex run is still refused.
2. **The app side.** *Decided: done.* Outside my lane, but the pack needs it: register the pack
   in `content/packs/index.ts`, draw the `$ ` prompt, show the starting-point
   line (`start`/`scene`), add `start`/`scene` to `src/engine/types.ts`, and
   colour shell code (optional). All small and pack-agnostic. Shall I make
   them, in separate commits, or leave them to the engine owner?
3. **Name and tagline**: "Git & the terminal", "Learn the terminal and Git,
   one command at a time". Keep?
4. **Covers**: one cover card each for Part 1 and Part 2 needs two
   illustrations in the BRIEF.md style. Add later, or skip?
