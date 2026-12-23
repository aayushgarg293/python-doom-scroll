# Operating Systems pack: content plan

The map for the OS pack, a pack of its own in the same app. The writers work
from this file, so change it here first.

**Status:** seven waves are written (431 cards) and the pack is in the app (it's in
`content/packs/index.ts`, so the pack picker shows it). After wave 6 a polish pass
had four reviewers read the whole pack for wrong claims, terms used before they're
taught, repeats and giveaways; their fixes are in, and five repeated cards were
dropped. The app now mixes the order options are shown in (`shownOptions`), and
pictures shrink to fit their box on narrow phones. Wave 7 added Files on disk,
Devices & I/O, the Save series and Virtual machines & containers.

## Who it's for

Someone who can code a little (a few Python or JavaScript scripts, maybe the
terminal from the Git pack) but has never looked under the hood. They have
used a laptop for years and never asked what the operating system does.

The goal: by the end, they can say what the kernel does and what an app does,
read and set file permissions, see processes and their exit codes, stop one
with a signal, explain why a laptop seems to do 100 things at once, picture
memory as pages, spot a race condition, and tell the story of what happens
from `python main.py` to the text on screen.

One idea per card, as everywhere. **Every card carries a picture in words or a
tiny command.** A picture in words is a small drawing in text (a queue of
jobs, three page frames, a folder tree); a tiny command is 1–5 lines of bash.

## The world of the pack

- The learner's computer belongs to **Riya** again (as in the Git pack): home
  folder `/home/riya`, user name `riya`. Her files: `~/chai-shop/menu.txt`,
  `prices.txt`, `notes.txt`, a script `run.sh`, a tiny `main.py`.
- Processes in pictures get friendly names, not numbers: `chai-timer`,
  `music`, `browser`, `zoom`. Jobs in scheduling pictures are `A`, `B`, `C`
  (with a word on what they are: "A = video export").
- Indian names stay in code and file contents, as CLAUDE.md allows. Hooks,
  bodies, explanations and labels are plain English. **No Hindi or Hinglish
  words in the UI.**
- Commands are **bash on Linux**. A Mac's terminal does the same for nearly
  everything here; where it differs (`stat` takes other flags on a Mac, there
  is no `/proc`), the card says so in a `quirk` line.

## Three kinds of card, three ways to check them

Every card is one of three kinds, and each is checked its own way. Nothing is
ever worked out by hand.

### 1. Commands you can run

`ps`, `kill`, `chmod`, `stat`, `echo $HOME`, pipes, `/proc/self`, exit codes.

- The checker runs the card's commands with bash in a fresh temporary folder
  and compares what the terminal shows with `output` (syntax, bug cards) or
  `answer` (predict cards). It reuses the Git pack's shell runner
  (`scripts/termcheck.py`): a pseudo-terminal 80 columns wide, a fresh home
  for Riya, `HOME` pointing there, the temporary path cleaned out of the
  output so it reads `/home/riya/...`.
- OS cards need a few things the Git pack doesn't, so the OS rules live in a
  small module of their own, `scripts/oscheck.py`, which calls termcheck's
  terminal runner rather than editing it (termcheck stays the Git chat's
  file). The pack opts in with `"runner": "shell", "shellProfile": "os"` in
  `pack.json`.
- **Runs as an ordinary user, never root.** As root, `chmod 000 notes.txt;
  cat notes.txt` still prints the file (tested: root skips permission
  checks), so a "Permission denied" card would be checked against a lie. When
  the checker itself runs as root (as in this sandbox), it drops to an
  unprivileged user (`setpriv --reuid=65534 --regid=65534 --clear-groups`) and
  gives that user the temporary folder. A built-in self-test fails the whole
  run if `chmod 000` then `cat` does *not* say "Permission denied".
- Fixed surroundings: `USER=riya`, `umask 022` (so new files are `rw-r--r--`),
  `LC_ALL=C.UTF-8`, `TZ=UTC`, a fixed `PATH`, no colours.
- **Nothing that changes between runs may be shown.** No process ids, times,
  dates, memory sizes, user or group names, host names, kernel versions.
  Cards print stable things instead: `wc -l`, `stat -c %A`, `stat -c %a`,
  `cat /proc/self/comm`, `kill -l 15`, an exit code with `echo $?`, `type cd`.
- The checker **refuses output that looks unstable**, the way the Python
  checker refuses `object at 0x…`:
  - a job-control line like `[1] 813` (interactive bash prints the PID when you
    start `sleep 30 &`; tested). Cards background jobs inside `( … )`, where
    bash prints nothing;
  - a `PID`, `PPID`, `TIME`, `RSS`, `VSZ` or `STIME` column header, or two or
    more lines that start with a bare number followed by a name (a PID list);
  - a clock time (`10:42`, `10:42:07`), a date (`2026-12-17`, `Dec 17`), a
    weekday name, or a `/proc/<number>` path;
  - a memory size (`8192 kB`, `1.2G`, `512M`);
  - and, like termcheck, any output that differs between two runs.
- The checker **refuses commands** whose output depends on the machine or the
  moment: `date`, `uptime`, `top`, `htop`, `free`, `df`, `du`, `whoami`, `id`,
  `who`, `hostname`, `uname -r`/`-a`, `nproc`, `ulimit`, `pgrep`, `pidof`,
  `ls -l` (it shows owner, group, size on disk and a date; use `stat -c %A`),
  `stat` formats other than `%A %a %n %s %F` (`%U %G %y` show names and dates),
  `ps` without a fixed `-o` column list that is safe (`comm=`, `args=`), and
  the variables `$$`, `$!`, `$PPID`, `$BASHPID`, `$RANDOM`, `$SECONDS`
  when echoed. (`kill $!` inside a subshell is fine: it uses the PID without
  showing it.) Plus termcheck's rules: nothing outside the card's folder
  (except reading `/proc/self/...`), no `sudo`, no network, no editors.
- Things tested in this sandbox that cards will use: `(sleep 30 & kill $!;
  wait $!; echo $?)` prints `143`; `bash -c "exit 3"; echo $?` prints `3`;
  `kill -l 9` prints `KILL`; `cat /proc/self/comm` prints `cat`; as an
  ordinary user, `chmod 000 n.txt; cat n.txt` prints
  `cat: n.txt: Permission denied`.

### 2. Things you can simulate

CPU scheduling (first come first served, shortest job first, round robin),
page replacement (FIFO, LRU, optimal), deadlock (the banker's algorithm), a
race on a shared counter, address translation, bits and bytes.

- A card's numbers come from a small Python simulator in
  `content/packs/os/sim/`, one module per idea:

  | Module | What it computes |
  |---|---|
  | `cpu.py` | FCFS, SJF, round robin (any time slice): finish, turnaround and waiting time per job, averages, the timeline (`AABBA C`) |
  | `paging.py` | FIFO, LRU, optimal: hits, faults, what's in each frame after each step |
  | `banker.py` | is a state safe, a safe order, can a request be granted |
  | `races.py` | every way two threads' steps can interleave, and the final values each gives (with and without a lock) |
  | `addresses.py` | split an address into page number and offset, translate with a page table, page size from bits |
  | `bits.py` | bits to bytes, KiB/MiB/GiB, powers of two, binary and hex |

  Plain Python, no libraries, each under ~120 lines, readable by a learner.
  They are **not** shipped in the app (`index.ts` imports card files only).
- **Each card's hidden `proof`** calls the simulator and must print the card's
  answer (quiz, true/false, predict) or its `output` (syntax cards):

  ```json
  "proof": "from cpu import rr\nprint(rr({'A': 5, 'B': 2, 'C': 1}, slice=2).avg_wait)"
  ```

- Topics that are simulated are marked `"simulated": true` in `pack.json`; in
  those topics, every card that states an answer or output with numbers in it
  must have a `proof`. So nobody can slip in a hand-worked answer.
- The simulators get their own tests, `scripts/test_os_sim.py` (CI already
  runs `scripts/test_*.py`), on textbook cases with known answers: Belady's
  anomaly (references 1 2 3 4 1 2 5 1 2 3 4 5 under FIFO: 9 faults with 3
  frames, 10 with 4), OSTEP's three-equal-jobs FCFS example, a classic
  banker's safe state.

### 3. Concepts

Kernel vs user space, system calls, virtual memory, what booting does, what a
thread is.

- Fact-checked against a **named source**, written in a `source` field. It
  isn't shown in the app. The checker requires `source` on every OS card that
  has neither `code` nor `proof` (concept-only cards: facts, most quiz and
  true/false cards), and it must start with one of the sources listed in
  `pack.json`:
  - `OSTEP`: *Operating Systems: Three Easy Pieces*, Arpaci-Dusseau (free
    online), with a chapter: `"OSTEP ch. 6, Limited Direct Execution"`
  - `man`: the Linux man pages, with page and section: `"man 2 fork"`
  - `kernel.org`: kernel documentation, with the page
  - `Wikipedia`, for dates and names in history facts only, with the
    article: `"Wikipedia History of Linux"`
- Writers quote nothing they haven't checked against that source.

## `proof` on any card type (checker change)

Today `proof` is allowed only on Python true/false cards (and the SQL
checker has its own). I'll generalise it in `scripts/verify_cards.py`:

- Any card type may carry `proof`. It must print the card's `answer` if the
  card has one, otherwise its `output`. A card with neither can't have a
  proof.
- It runs with the pack's `proofRunner` (default: the pack's own runner), so
  the Python pack works exactly as now. The OS pack sets
  `"proofRunner": "python", "proofPath": "sim"`, which puts `sim/` on the
  import path.
- The existing Python true/false proofs keep passing unchanged; I'll run the
  whole checker before and after to show nothing else moved.

## How a card looks

- **Command cards** look like the Git pack's: code with a `$ ` prompt, and
  the terminal's text as the output or the answer.
- **Simulation and concept cards** need their picture in words to show up as a
  block of monospace text, like a code block but not run (open question 1):

  ```
  job  arrives  needs
  A    0        3
  B    0        1
  C    0        2
  ```

  At most 7 lines, 34 characters wide, so it fits a phone.

## Writing style for OS cards

Same as CLAUDE.md, plus:

- One idea per card, and always a picture in words or a tiny command.
- Explain each word the first time it shows up (kernel, process, PID,
  signal, page, frame, thread, system call), and say why it's called that
  when there's a good reason.
- Never show a PID, a time or a memory size; talk about "a number the OS
  hands out" instead.
- Scheduling and paging pictures: 3 jobs or 3 frames, at most 4; reference
  strings of at most 10 pages. Small enough to work through in your head.
- Explanations point at the picture: "B is the shortest, so it goes first and
  waits 0."

## Card-type mix per topic

| Type | Share | Used for |
|---|---|---|
| predict | ~30% | "What does the terminal show?" on commands; sim questions are quiz cards |
| syntax (learn) | ~25% | One command or one idea with its picture |
| quiz | ~20% | Simulations (with proof) and concepts (with source) |
| true/false | ~12% | Myths ("closing the lid stops every program"), with proof or source |
| bug | ~8% | `chmod` digits wrong, a missing `./`, forgetting `export` |
| try-it | 1 per topic | "Now try it in your own terminal" |

One arcade "boss" card near the end of each topic (level 2), and zine mood
for history facts, as in the other packs.

## The path (12 topics)

Card counts are rough targets. Pack colours: peacock, sindoor, ink.

### 1. What an OS is: the kernel and the apps (~18)

- An OS is the program that runs all the other programs
- Without it, every app would have to drive the hardware itself (picture:
  apps → OS → screen, disk, keyboard)
- The kernel: the always-running core. Apps are guests; the kernel is the host
- Kernel space vs user space: two rooms, apps can't walk into the kernel's
- Why the split: one crashing app can't take down the others
- Linux, Windows, macOS, Android, iOS: which OS is in your phone (Android
  runs the Linux kernel)
- The shell is a program too, with commands built in (`type cd` → "cd is a
  shell builtin")
- Try-it: open a terminal and run `uname`

### 2. Files and folders, paths, permissions (~32)

- Everything is a file: a folder tree from `/`
- Absolute vs relative paths; `.` and `..` (a short recap for Git-pack
  readers)
- `stat -c %F` : regular file vs directory
- File size in bytes: `stat -c %s menu.txt`, and why it's bytes
- Hidden files start with a dot (`ls -a`)
- Permission letters: `rwx` for owner, group, others (picture of the 9 slots)
- `stat -c %A notes.txt` → `-rw-r--r--`
- `chmod u+x run.sh`, `chmod go-r`, `chmod 640` and the digits (4 = r, 2 = w,
  1 = x)
- Why a script needs `x` to run with `./run.sh`; "Permission denied"
- What `x` means on a folder (you can go in)
- `umask`: why new files start as `rw-r--r--`
- root can read anything (concept, man 7 credentials); why `sudo` is scary
- Bug cards: `chmod 466` when you meant `644`, `chmod +x` forgotten
- Boss: read three permission strings, who can do what

### 3. Processes: programs vs processes, `ps`, parent and child, exit codes (~26)

- A program is a recipe on disk; a process is the cooking happening now
- Two terminals running `python3` = two processes, one program
- `cat /proc/self/comm` prints `cat`: a process can look at itself
- Every process gets a number (PID), but we never print it: it changes every
  run
- Parent and child: the shell starts every command you type (picture: a tree)
- `ps -o comm=` shows just the names
- `( sleep 1 & )`: running something in the background
- Exit codes: 0 means success, anything else means "something went wrong"
- `bash -c "exit 3"; echo $?` → `3`; `ls nowhere; echo $?` → `2`
- `&&` and `||` use exit codes
- `true; echo $?` / `false; echo $?`
- A zombie: a child that finished but its parent hasn't asked how it went
  (concept, OSTEP ch. 5)
- fork and exec, in pictures (concept; the series in topic 12 goes deeper)

### 4. Signals: `kill`, Ctrl+C (~18)

- A signal is a tap on a process's shoulder
- Ctrl+C sends SIGINT ("interrupt")
- `kill` doesn't always kill: it sends a signal, SIGTERM by default
- `kill -l 15` → `TERM`, `kill -l 9` → `KILL`, `kill -l 2` → `INT`
- `(sleep 30 & kill $!; wait $!; echo $?)` → `143` = 128 + 15
- Killed with 9: 137 = 128 + 9; Ctrl+C: 130 (a quiz, not a run: a background job ignores SIGINT when job control is off, so `kill -INT $!` in a card is racy)
- SIGKILL can't be caught; SIGTERM can (`trap 'echo bye' TERM`)
- `trap` in a script: clean up before quitting
- Ctrl+Z pauses (SIGTSTP), `fg` resumes (concept)
- Boss: three exit codes, which signal ended each process

### 5. Scheduling: why your laptop seems to do 100 things at once (~30, simulated)

- One CPU core runs one thing at a time; switching fast looks like
  everything at once (picture: a timeline)
- A context switch: saving one process's place and loading another's
- Turnaround time and waiting time, defined with a picture
- First come, first served (FCFS): simple, but a long job up front makes
  everyone wait (the convoy effect)
- Shortest job first (SJF): best average wait, but you must know the lengths
- Round robin: a time slice each, in turns; fair and responsive
- Small slice = snappy but lots of switching; big slice = FCFS again
- Many quiz cards: "average waiting time?", "who finishes second?", "what
  does the timeline look like?", all proved by `cpu.py`
- Myth: more apps open = each one runs slower in proportion (true/false,
  with a picture)
- `nice` (concept): asking the scheduler to go easy on your job
- Boss: round robin with slice 2 on three jobs, finish order

### 6. Threads vs processes (~16)

- A thread is a worker inside a process; a process can have many
- Threads share memory; processes don't (picture: one kitchen, two cooks vs
  two kitchens)
- Why a browser uses many processes (one tab crashing doesn't take down all)
- Why threads are cheaper to start
- `grep Threads /proc/self/status` shows `Threads: 1`: `grep` itself is a
  one-thread process (checked in the sandbox before a card uses it)
- A Python script with two threads (concept card; the GIL is out of scope)

### 7. Memory: bits and bytes, the stack and the heap, virtual memory, pages, swapping (~36, simulated)

- Bits and bytes: 8 bits in a byte, 1 KiB = 1024 bytes (`bits.py`)
- Why computers like powers of two
- An address is just a number for a byte's place
- The stack: function calls pile up like plates; the heap: space you ask for
- Stack overflow: too many plates (a Python `RecursionError` mention)
- Virtual memory: every process thinks it has the whole house to itself
- Pages and frames: memory in fixed-size boxes (picture)
- Address translation: page number + offset (`addresses.py`), quiz cards
- A page fault: the page isn't in memory yet, so the OS fetches it
- Page replacement: FIFO, LRU, optimal, with 3 frames (`paging.py`)
- Belady's anomaly: more frames, more faults (with FIFO)
- Swapping: parking pages on disk when memory is full; why a full laptop
  crawls
- Boss: LRU with 3 frames over 8 references, how many faults

### 8. Concurrency: race conditions, locks, deadlock (~28, simulated)

- Two cooks, one counter: `count = count + 1` is really three steps
- A race condition: the result depends on who goes first (`races.py`
  enumerates every interleaving: both 1 and 2 are possible)
- A lock: only one cook at the counter at a time (with a lock, only 2)
- Critical section, defined
- Deadlock: two people, two chopsticks, each holding one (picture)
- The four conditions for deadlock (OSTEP ch. 32)
- Break one condition, no deadlock: always pick up chopsticks in the same
  order
- The banker's algorithm: only grant a request if a safe order still exists
  (`banker.py`), quiz cards with a small table
- Boss: is this state safe? If so, in which order can everyone finish?

### 9. System calls: how a program asks the kernel for help (~20)

- An app can't touch the disk itself; it asks the kernel (a system call)
- `print()` ends in a `write` system call (concept, man 2 write)
- `python3 -c 'import os; os.write(1, b"hi\n")'` → `hi`: the raw call
- File descriptors 0, 1, 2: standard input, output, error
- `ls nowhere 2> /dev/null; echo $?`: errors go to 2
- `open`, `read`, `write`, `close`: the four you use without knowing it
- `fork`, `exec`, `wait`, `exit`: how the shell runs your command
- The trap into kernel mode and back (OSTEP ch. 6)
- Why system calls are slower than a normal function call

### 10. Boot: from power button to login (~16)

- The power button: firmware (BIOS/UEFI) wakes up first
- Firmware finds a bootloader (GRUB on many Linux machines)
- The bootloader loads the kernel into memory
- The kernel starts the first process (PID 1, `systemd` on most Linux
  distros), the ancestor of all others
- Then services, then the login screen
- An order card would be ideal here, but order cards need runnable code: so
  quiz and true/false cards with `source`, and a picture of the chain
- Why "booting": from "pulling yourself up by your bootstraps"

### 11. Environment variables and the shell (~22)

- An environment variable: a named setting every process carries
- `echo $HOME` → `/home/riya`
- `echo $USER` → `riya`
- `NAME=chai; echo $NAME`
- `export`: passing a variable down to child processes
  (`X=1; bash -c 'echo $X'` prints an empty line; with `export`, `1`)
- A child can't change its parent's variables
- `PATH`: where the shell looks for commands; why `./run.sh` needs the `./`
- `type -t cd` → `builtin`, `type -t ls` → `file`: built-in commands vs programs
- Quotes: `echo "$HOME"` vs `echo '$HOME'`
- Bug cards: a space around `=` (`NAME = chai`), forgetting `export`
- Try-it: `env | wc -l` on your own machine (not a card's output: it varies)

### 12. Series: what happens when you run `python main.py` (8 parts)

1. You type the line; the shell splits it into words
2. The shell searches `PATH` and finds `python3`
3. The shell forks: now there are two shells for a moment
4. The child execs Python: same process, new program
5. The kernel maps Python into memory, page by page
6. Python opens `main.py` with system calls: `open`, `read`
7. `print()` becomes a `write` to file descriptor 1, and the terminal shows it
8. Python exits with code 0, and the shell, waiting, gets the exit code back
   (try-it: `python3 main.py; echo $?`)

## Facts (sprinkled every 5 cards, zine mood)

Only well-documented facts, each with its `source`:

- 1969: Ken Thompson and Dennis Ritchie start Unix at Bell Labs, on a spare
  PDP-7
- The name: a pun on Multics, the big system Bell Labs had just left
- 1973: Unix is rewritten in C, so it can move to other computers
- 25 August 1991: Linus Torvalds posts that he's doing a free OS, "just a
  hobby, won't be big and professional like gnu"
- The name "kernel": the seed inside a nut, with the shell around it; that's
  why the program you type into is called a shell
- 1993: Windows NT 3.1, led by Dave Cutler; every Windows since XP is built
  on NT
- Android runs on the Linux kernel; macOS and iOS share the XNU kernel
- Tux the penguin, Linux's mascot (1996, drawn by Larry Ewing)
- Every one of the world's 500 fastest supercomputers runs Linux (TOP500,
  since November 2017)
- The year 2038 problem: 32-bit clocks run out of seconds on 19 January
  2038
- The first "bug": the moth taped into the Harvard Mark II logbook (1947)
- Ctrl+Alt+Delete: an IBM engineer's shortcut, never meant for users

Each fact is checked against its source while writing; any I can't confirm
is dropped.

## Totals

About 270 topic cards + about 55 facts ≈ 325 cards.

## Waves

| Wave | Topics | Cards (approx.) | Also |
|---|---|---|---|
| 0 | none | 0 | pack skeleton, `oscheck.py` (bash runner, OS rules), `proof` on any card, `source` rule, the simulators and their tests |
| 1 | 1 OS & kernel, 2 Files & permissions | 50 + 10 facts | |
| 2 | 3 Processes, 4 Signals | 44 + 9 facts | |
| 3 | 5 Scheduling, 6 Threads | 46 + 9 facts | |
| 4 | 7 Memory | 36 + 7 facts | |
| 5 | 8 Concurrency, 9 System calls | 48 + 10 facts | |
| 6 | 10 Boot, 11 Environment, 12 Series | 46 + 10 facts | add the pack to `content/packs/index.ts` |
| 7 | 12 Files on disk, 13 Devices, 14 Save series, 15 VMs & containers (runpy moves to 16) | 59 + 7 facts | `sim/disk.py`; oscheck allows `stat -c %h` and /dev/zero, /dev/urandom, refuses inode numbers |

Each wave: one writer per topic, each editing only its own card file
(`cards/NN-topic.json`, ids `os-<topic>-NNN`); every card reviewed; one commit
per topic; `python3 scripts/verify_cards.py --pack os` and the whole checker
green before every push.

## Wave 7: files on disk, devices, virtual machines

Status: **written** (24 + 16 + 6 + 13 cards, 7 facts). The outline below is the
approved plan; the cards follow it, with `stat -c %N` in place of `readlink`
(the checker refuses readlink's machine-dependent paths). Networking stays out:
the Networking pack (another branch) has it, "Type a URL, press Enter" included.

New topics go before the `runpy` series, so it stays the pack's finale. Topic
`order` becomes: 1–11 as now, **12 Files on disk**, **13 Devices**,
**14 the save series**, **15 Virtual machines & containers**, 16 `runpy`.
Progress is keyed on card ids, so reordering topics loses nothing.

### 12. Files on disk: inodes, links, blocks (~22)

Builds on topic 2 (files, permissions) and topic 9 (open, read, write, fds).
- A disk is a row of same-size **blocks**; a file system decides which blocks
  hold what (OSTEP ch. 40, picture of a tiny disk: inodes, bitmaps, data).
- The **inode**: the file's record (size, owner, permissions, where its blocks
  are), but *not* its name. A folder is a list of name → inode (picture).
- `ln a.txt b.txt` makes a second name for the same file; `stat -c %h` counts
  names (2); writing through one name shows through the other; `[ a -ef b ]`.
- `rm` only removes a name (`unlink`): the file goes when its count hits 0 and
  no process still has it open. Predict: `ln`, `rm a.txt`, `cat b.txt`.
- `ln -s`: a **symbolic link** is a small file holding a path; `readlink`;
  delete the target and it dangles (`cat: link: No such file or directory`).
- `mv` on the same disk renames: no data is copied (man 2 rename).
- A folder's link count: `stat -c %h shop` is 2, then 3 with a subfolder.
- A 3-byte file still takes a whole block (concept, picture; block counts vary
  by file system, so no `%b`, `du` or `df` on cards).
- Bug cards (`ln -s` with a path that's wrong from the link's folder), true/false
  myths ("deleting a file wipes its bytes"), a boss, a try-it.
- **Checker change:** inode numbers differ on every run, so `oscheck.py` will
  refuse `stat -c %i` and `ls -i` (test added), like process ids today.

### 13. Devices and I/O (~14, simulated)

- Devices are slow next to the CPU; **polling** (keep asking) vs **interrupts**
  (the device taps the OS on the shoulder, met in topic 5) (OSTEP ch. 36).
- **DMA**: the device copies to memory itself, leaving the CPU free.
- **Device drivers**: the code that speaks one device's language; over 70% of
  Linux's code is drivers (OSTEP ch. 36).
- `/dev`: `head -c 5 /dev/zero | wc -c`, `/dev/null` (met in topic 2),
  `/dev/urandom` (only counted, never shown); character vs block devices.
- Hard disks: a seek, a wait for the platter to turn, then the transfer. A new
  simulator `sim/disk.py` (tested in `scripts/test_os_sim.py`) works out
  rotation and I/O times from RPM and seek time, so every number on a card
  comes from a proof (OSTEP ch. 37: 7,200 RPM, 8.3 ms a turn).
- SSDs: no moving parts, but flash wears out with writes (OSTEP ch. 44).
- A boss and a try-it.

### 14. Series: what happens when you press Save (6 parts)

One `notes.txt`, followed from the editor to the disk:
1. The editor calls `open` and `write` (a `.py` in `files` that saves a note).
2. `write` returns before the disk is touched: the bytes wait in memory, in the
   **page cache** (picture; OSTEP ch. 40).
3. `fsync` asks the kernel to push them to the disk now (`os.fsync`, man 2 fsync).
4. The file system picks free blocks and updates the inode and bitmap (picture).
5. A crash halfway could leave those out of step; a **journal** writes down the
   plan first, so a crash can be cleaned up (OSTEP ch. 42).
6. Try-it finale: save to a temporary file, then `mv` it over the old one, so
   readers see the old note or the new one, never half of each (man 2 rename).

### 15. Virtual machines and containers (~12)

Concept cards with pictures (GitHub's Ubuntu runners limit the tools that make
containers, so no commands that start one).
- A **virtual machine**: a whole pretend computer, with its own OS, run by a
  **hypervisor** (a virtual machine monitor) (OSTEP appendix B).
- How the hypervisor stays in charge: the guest OS runs in user mode, and its
  privileged steps trap to the hypervisor (builds on topic 1's user/kernel mode
  and topic 9's traps).
- A **container**: programs that share the host's kernel, but each gets its own
  view of processes, files and network: **namespaces** (man 7 namespaces), and
  its own limits on CPU and memory: **cgroups** (man 7 cgroups).
- VM vs container picture; "a container has its own kernel" myth; a boss.

### Facts (~6)

History and world cards, sourced from Wikipedia for dates and names:
the first hard disk (IBM's RAMAC, 1956), the Unix file system and the Fast
File System, journaling arriving in Linux's ext3, IBM's VM/370 virtual machines,
VMware, `chroot` and Docker. Each is kept only if a downloaded source confirms
it; each lands after the topic it leans on (checked with the feed simulator).

### Before the writers start

- `oscheck.py`: refuse inode numbers (with a test).
- `sim/disk.py` and its tests.
- Download the sources: OSTEP ch. 36 (I/O devices), 37 (hard disks),
  42 (crash consistency), 44 (SSDs), appendix B (virtual machines); man 2 link,
  unlink, symlink, rename, fsync, stat; man 7 inode, namespaces, cgroups;
  Wikipedia articles for the facts. (The OSTEP chapters are already fetched.)

## Decisions (from the open questions)

1. **Picture in words:** approved. `picture` is a card field, drawn under the
   hook on dashed graph paper, labelled PICTURE.
2. **Shell runner:** the Git branch is merged into this one; `oscheck.py` calls
   termcheck's pieces and never edits it.
3. **Sources:** the OSTEP site, man7.org, docs.kernel.org and en.wikipedia.org
   are reachable from the `python-doom-scroll` cloud environment. History facts
   cite Wikipedia for dates and names (`"Wikipedia History of Unix"`); concept
   cards cite OSTEP, man pages or kernel.org.
4. Tagline "Look under the hood of your computer" and ~325 cards: kept.
