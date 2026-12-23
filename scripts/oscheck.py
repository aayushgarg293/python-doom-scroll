"""Run and check the OS pack's command cards: shell packs with "shellProfile": "os".

The OS pack teaches what's under the hood (processes, signals, permissions), so its
commands look at things the Git pack never does: /proc/self, exit codes, signals,
permission bits. It reuses termcheck's terminal (a pseudo-terminal 80 columns wide,
a fresh home for Riya at /home/riya, the same cleaning of the output) and adds:

  * an ordinary user. Root skips permission checks: as root, `chmod 000 notes.txt;
    cat notes.txt` still prints the file, so a "Permission denied" card would be
    checked against a lie. When the checker runs as root, the card's commands run
    as the unprivileged user `nobody` (uid 65534), who owns the card's folder.
    `permission_problem()` checks that permissions really bite before any card runs;
  * umask 022, so a new file is rw-r--r-- everywhere;
  * nothing that changes between runs. Process ids, times, dates, memory sizes and
    user names must never be shown:
      - refused commands: date, uptime, top, free, df, du, id, who, nproc, ulimit,
        pgrep, pidof, jobs, pkill, killall and more (OS_BANNED); `ps` except with a
        safe column list (`ps -o comm=`); `stat` except with a format of %A %a %n
        %N %s %F %h (no inode numbers: they differ on every run); `ls -i`; `kill` except on $!, $$ or a job (%1), or with -l;
      - refused variables, except as what kill or wait act on: $$, $!, $PPID,
        $BASHPID, $RANDOM, $SECONDS, $UID, $HOSTNAME and friends;
      - /proc only as /proc/self/comm, cmdline, status or fd; /dev/null, /dev/zero and
        /dev/urandom are fine (random bytes still fail the two-runs check);
      - refused output: a job-control line ("[1] 813", "[1]+ Done"), a ps-style
        column header (PID, TIME, RSS...), two or more lines that start with a
        bare number then a name (a PID list), a clock time, a date, a weekday, a
        /proc/<number> path, a memory size (8192 kB, 1.2G), a Pid:/Uid: line;
      - and, like termcheck, output that differs between two runs.

A card's `proof` is not run here: OS packs prove their answers with Python
(pack.json's proofRunner), which verify_cards.py runs.
"""

from __future__ import annotations

import os
import re
import select
import signal
import subprocess
import tempfile
import time
from pathlib import Path

import termcheck

NOBODY = 65534
UMASK = 0o022
PROFILE = "os"

OS_BANNED = {
    "top": "its numbers change every second",
    "htop": "its numbers change every second",
    "uptime": "its output changes every run",
    "free": "memory sizes differ on every machine and every run",
    "vmstat": "its numbers change every run",
    "df": "disk sizes differ on every machine",
    "du": "sizes on disk differ between file systems",
    "id": "user and group numbers differ on every machine",
    "who": "its output depends on the machine",
    "w": "its output depends on the machine",
    "users": "its output depends on the machine",
    "last": "its output depends on the machine",
    "nproc": "the number of cores differs on every machine",
    "lscpu": "it describes this machine's CPU",
    "ulimit": "limits differ between machines",
    "pgrep": "it prints process ids",
    "pidof": "it prints process ids",
    "jobs": "jobs -l and friends print process ids",
    "pkill": "it could stop processes outside the card",
    "killall": "it could stop processes outside the card",
    "lsof": "it lists the whole machine's files",
    "strace": "its output has addresses and process ids",
    "dmesg": "it shows the machine's own messages",
    "journalctl": "it shows the machine's own messages",
    "systemctl": "it talks to the machine's services",
    "mount": "it lists the machine's own disks",
    "lsblk": "it lists the machine's own disks",
    "ip": "it shows the machine's network",
    "ifconfig": "it shows the machine's network",
    "watch": "it never ends",
    "time": "times change every run",
    "shutdown": "never",
    "reboot": "never",
    "poweroff": "never",
    "halt": "never",
    "chown": "cards can't change owners as an ordinary user",
    "which": "the path it prints differs between machines (use type -t)",
    "whereis": "the paths it prints differ between machines",
    "readlink": "the paths it prints differ between machines",
}
PROC_ALLOWED = re.compile(r"/proc/self/(?:comm|cmdline|status|fd)\b/?")
SAFE_PATHS = re.compile(r"/proc/self/(?:comm|cmdline|status|fd)\b/?|/dev/(?:null|zero|urandom)\b")
VOLATILE_VAR = re.compile(
    r"\$(?:\$|!|\{?(?:PPID|BASHPID|RANDOM|SRANDOM|SECONDS|EPOCHSECONDS|EPOCHREALTIME|UID|EUID|GROUPS|"
    r"HOSTNAME|HOSTTYPE|MACHTYPE|OSTYPE|BASH_VERSION|BASH_VERSINFO)\b\}?)"
)
PS_SAFE_COLUMNS = {"comm", "args", "cmd", "command", "ucomm"}
STAT_SAFE = set("AanNsFh%")
SEGMENT_SPLIT = re.compile(r"&&|\|\||[;&|()]")

# Output that would change between runs or machines.
UNSTABLE_OUTPUT = [
    (re.compile(r"^\[\d+\][+-]?\s+(?:\d+|Done|Terminated|Killed|Stopped|Running|Exit|Interrupt)", re.M),
     "a job-control line (it shows a process id, or appears at a moment that varies): start background jobs inside ( )"),
    (re.compile(r"\b(?:PID|PPID|TIME|RSS|VSZ|STIME|%CPU|%MEM)\b"), "a ps-style column (process ids, times or memory)"),
    (re.compile(r"(?<![\w.:])\d{1,2}:\d{2}(?::\d{2})?(?![\w.:])"), "a clock time"),
    (re.compile(r"\b\d{4}-\d{2}-\d{2}\b"), "a date"),
    (re.compile(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\b"), "a date"),
    (re.compile(r"\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b"), "a date"),
    (re.compile(r"/proc/\d+"), "a /proc/<process id> path"),
    (re.compile(r"\b\d+(?:\.\d+)?\s?(?:kB|KB|MB|GB|KiB|MiB|GiB|TiB)\b|\b\d+(?:\.\d+)?[KMG]\b"), "a memory size"),
    (re.compile(r"^(?:Pid|PPid|TracerPid|Tgid|Ngid|Uid|Gid|Vm\w+|Rss\w+):", re.M), "a process id, user number or memory line from /proc"),
]
OS_PATH = "/usr/local/bin:/usr/bin:/bin"
PID_LIST = re.compile(r"^[ \t]*\d+[ \t]+\S", re.M)


# ---------------------------------------------------------------- linting


def _segments(line: str) -> list[list[str]]:
    """The simple commands on a line, each as its words (quotes kept as typed)."""
    return [seg.split() for seg in SEGMENT_SPLIT.split(line) if seg.strip()]


def _option_value(words: list[str], short: str, long_: str) -> list[str]:
    values = []
    for i, w in enumerate(words):
        if w == short and i + 1 < len(words):
            values.append(words[i + 1])
        elif w.startswith(long_ + "="):
            values.append(w[len(long_) + 1 :])
        elif w.startswith(short) and len(w) > len(short) and short != "-c":
            values.append(w[len(short) :])
    return values


def lint_code(code: str, *, typed: bool = True) -> list[str]:
    """Problems with commands an OS card runs: termcheck's rules (with /proc/self, /dev/null,
    /dev/zero and /dev/urandom allowed) plus the OS rules above."""
    masked = SAFE_PATHS.sub("/home/riya/x", code)
    problems = termcheck.lint_code(masked, typed=typed)
    for n, line in enumerate(code.split("\n"), 1):
        stripped = line.strip()
        for path in re.findall(r"/proc[^\s'\";|&)]*", stripped):
            if not PROC_ALLOWED.fullmatch(path) and not PROC_ALLOWED.match(path + "/"):
                problems.append(f"line {n} reads {path}: only /proc/self/comm, cmdline, status and fd are stable")
        for words in _segments(stripped):
            cmd = words[0]
            reason = OS_BANNED.get(cmd)
            if reason:
                problems.append(f"line {n} runs {cmd}: {reason}")
            if cmd not in ("kill", "wait") and VOLATILE_VAR.search(" ".join(words)):
                var = VOLATILE_VAR.search(" ".join(words)).group(0)
                problems.append(f"line {n} uses {var}: it changes every run (use it only with kill or wait)")
            if cmd == "ps":
                columns = _option_value(words, "-o", "--format")
                names = {c.rstrip("=") for value in columns for c in value.strip("'\"").split(",")}
                if not columns or not names <= PS_SAFE_COLUMNS or len(words) != 1 + 2 * len(columns):
                    problems.append(f"line {n}: ps may only print names, like `ps -o comm=` (ids and times change every run)")
            if cmd == "stat":
                formats = [w for i, w in enumerate(words) if i and words[i - 1] in ("-c", "--printf")]
                formats += [w.split("=", 1)[1] for w in words if w.startswith(("--format=", "--printf="))]
                if not formats:
                    problems.append(f"line {n}: plain stat shows dates, owners and disk numbers; use stat -c %A (or %a %n %s %F %h)")
                for fmt in formats:
                    bad = {d for d in re.findall(r"%(.)", fmt.strip("'\"")) if d not in STAT_SAFE}
                    if bad:
                        problems.append(f"line {n}: stat %{', %'.join(sorted(bad))} shows owners, dates, inode or disk numbers")
            if cmd == "ls" and any(w == "--inode" or re.fullmatch(r"-[a-zA-Z]*i[a-zA-Z]*", w) for w in words[1:]):
                problems.append(f"line {n}: ls -i shows inode numbers, which differ on every run; compare files with [ a -ef b ]")
            if cmd == "kill":
                rest = words[1:]
                if "-l" in rest or "-L" in rest:
                    continue
                if rest and rest[0] == "-s" and len(rest) > 1:
                    rest = rest[2:]
                elif rest and re.fullmatch(r"-[A-Z]+|-\d+", rest[0]):
                    rest = rest[1:]
                if not rest or not all(re.fullmatch(r"\$!|\$\$|%\d+", t) for t in rest):
                    problems.append(f"line {n}: kill only $!, $$ or a job like %1 (a number could hit a real process)")
    return problems


def unstable(output: str) -> list[str]:
    """Why this output would differ between runs or machines (empty if it's fine)."""
    found = []
    for pattern, what in UNSTABLE_OUTPUT:
        if pattern.search(output):
            found.append(f"the output shows {what}: {pattern.search(output).group(0).strip()!r}")
    if len(PID_LIST.findall(output)) >= 2:
        found.append("the output looks like a list of process ids (lines starting with a number, then a name)")
    return found


# ---------------------------------------------------------------- running


def _drop() -> bool:
    return os.geteuid() == 0


def _preexec(terminal: bool):
    def run() -> None:
        os.umask(UMASK)
        if _drop():
            os.setgroups([])
            os.setgid(NOBODY)
            os.setuid(NOBODY)
        if terminal:
            import fcntl
            import termios

            fcntl.ioctl(0, termios.TIOCSCTTY, 0)

    return run


def _run_in_terminal(code: str, cwd: Path, env: dict[str, str]) -> tuple[int, bytes]:
    """termcheck's terminal, run as an ordinary user with umask 022."""
    import fcntl
    import struct
    import termios

    master, slave = os.openpty()
    fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", termcheck.ROWS, termcheck.COLUMNS, 0, 0))
    attrs = termios.tcgetattr(slave)
    attrs[3] &= ~termios.ECHO
    termios.tcsetattr(slave, termios.TCSANOW, attrs)
    proc = subprocess.Popen(
        [termcheck.BASH, "--norc", "--noprofile", "-i", "-c", code],
        stdin=slave,
        stdout=slave,
        stderr=slave,
        cwd=cwd,
        env=env,
        start_new_session=True,
        preexec_fn=_preexec(terminal=True),
        close_fds=True,
    )
    os.close(slave)
    chunks: list[bytes] = []
    timed_out = False
    try:
        deadline = time.monotonic() + termcheck.RUN_TIMEOUT_SECONDS
        while True:
            left = deadline - time.monotonic()
            if left <= 0:
                timed_out = True
                break
            ready, _, _ = select.select([master], [], [], left)
            if not ready:
                continue
            try:
                chunk = os.read(master, 65536)
            except OSError:
                break
            if not chunk:
                break
            chunks.append(chunk)
    finally:
        if timed_out:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
        os.close(master)
        status = proc.wait()
    return (-1 if timed_out else status), b"".join(chunks)


def _give_away(root: Path) -> None:
    if not _drop():
        return
    for path in [root, *root.rglob("*")]:
        os.lchown(path, NOBODY, NOBODY)


def run(pack_dir: Path, card: dict, code: str) -> termcheck.Run:
    """Run `code` (a card's code or fix) from the card's starting point, as an ordinary user."""
    with tempfile.TemporaryDirectory(prefix="card-") as folder:
        root = Path(folder).resolve()
        home = termcheck._write_home(root)
        env = termcheck._env(root, home)
        # termcheck puts a stand-in git first on PATH; OS cards don't use it, and `echo $PATH`
        # should show what a learner's machine might: plain system folders.
        env["PATH"] = OS_PATH
        files = card.get("files")
        if isinstance(files, dict):
            for name, contents in files.items():
                if isinstance(name, str) and isinstance(contents, str) and re.match(r"^[\w][\w.-]*$", name):
                    (home / name).write_text(contents, encoding="utf-8")
                    if name.endswith(".sh"):
                        (home / name).chmod(0o644)  # a script starts without x, as a saved file does
        _give_away(root)
        cwd = home
        setup = termcheck.setup_script(pack_dir, card)
        if setup.strip():
            where_file = root / ".card-cwd"
            done = subprocess.run(
                [termcheck.BASH, "--norc", "--noprofile", "-euo", "pipefail", "-c",
                 termcheck._to_real(setup, home) + f"\npwd > '{where_file}'\n"],
                cwd=home,
                env=env,
                capture_output=True,
                text=True,
                timeout=termcheck.RUN_TIMEOUT_SECONDS,
                preexec_fn=_preexec(terminal=False),
            )
            if done.returncode != 0:
                last = (done.stderr.strip().splitlines() or [f"exit {done.returncode}"])[-1]
                return termcheck.Run(-2, "", [f"the setup failed: {termcheck.clean(last, root)}"])
            cwd = Path(where_file.read_text(encoding="utf-8").strip())
        # A trailing no-op, so bash never hands its own process over to the last command (as `bash -c`
        # does). In a real terminal the shell stays: `ps -o comm=` shows bash and ps, not just ps.
        status, raw = _run_in_terminal(termcheck._to_real(code, home) + "\n:", cwd, env)
        text = termcheck.clean(raw.decode("utf-8", errors="replace"), root)
        problems = []
        if termcheck.ANSI.search(text) or "\x1b" in text:
            problems.append("the output has colour or control codes")
        if str(root) in text or ("card-" in text and "/tmp" in text):
            problems.append("the output shows the checker's temporary folder")
        if status == -1:
            problems.append(f"timed out after {termcheck.RUN_TIMEOUT_SECONDS}s (waiting for typing?)")
        problems.extend(unstable(text))
        return termcheck.Run(status, text, problems)


def permission_problem() -> str | None:
    """None if permissions really bite for the user cards run as; else why not."""
    result = run(Path("."), {}, "touch f\nchmod 000 f\ncat f")
    if result.output != "cat: f: Permission denied":
        return ("permission cards can't be checked here: after chmod 000, cat printed "
                f"{result.output!r} (running as root without a way to drop to an ordinary user?)")
    return None


# ---------------------------------------------------------------- checking


def check_fields(card: dict, where: str, setups: set[str], report) -> None:
    """termcheck's field rules (scene, start, setup, files, no commit ids), with the OS lint for commands."""
    shell_only = {k: v for k, v in card.items() if k not in ("code", "fix", "proof", "setup")}
    if "setup" in card:
        shell_only["setup"] = "true"  # its presence matters for the scene rules; its commands are linted below
    termcheck.check_fields(shell_only, where, setups, report)
    for name in ("code", "fix"):
        if isinstance(card.get(name), str):
            for problem in lint_code(card[name]):
                report.error(where, f"{name}: {problem}")
    if isinstance(card.get("setup"), str):
        for problem in lint_code(card["setup"], typed=False):
            report.error(where, f"setup: {problem}")


def check_card(card: dict, where: str, pack_dir: Path, setups: set[str], report, show: bool) -> None:
    check_fields(card, where, setups, report)
    if card.get("start") is not None and card.get("start") not in setups:
        return
    ctype = card.get("type")
    code = card.get("code")
    if not isinstance(code, str):
        return
    first = run(pack_dir, card, code)
    if show:
        print(f"--- {where}\n{first.output}")
    for problem in first.problems:
        report.error(where, problem)
    if first.status in (-1, -2):
        return
    again = run(pack_dir, card, code)
    if again.output != first.output:
        report.error(where, "printed different things on two runs: show only what never changes")
    shown = first.output
    if ctype == "predict" and shown != card.get("answer"):
        report.error(where, f"the terminal showed {shown!r}, but the card's answer is {card.get('answer')!r}")
    if "output" in card:
        if shown != card["output"]:
            report.error(where, f"the terminal showed {shown!r}, but the card says {card['output']!r}")
    elif ctype in ("syntax", "order") and shown:
        report.error(where, f"the terminal showed {shown!r}; add it as the card's 'output'")
    if ctype == "order" and shown == card.get("output"):
        lines = code.split("\n")
        for i in range(len(lines) - 1):
            if lines[i] == lines[i + 1]:
                continue
            swapped = lines[:i] + [lines[i + 1], lines[i]] + lines[i + 2 :]
            if run(pack_dir, card, "\n".join(swapped)).output == shown:
                report.error(where, f"lines {i + 1} and {i + 2} can swap and it still shows the same: two right answers")
    fix = card.get("fix")
    if ctype == "bug" and isinstance(fix, str):
        fixed = run(pack_dir, card, fix)
        if show:
            print(f"--- {where} (fixed)\n{fixed.output}")
        for problem in fixed.problems:
            report.error(where, f"the fix: {problem}")
        if fixed.status not in (-1, -2) and fixed.output == shown:
            report.error(where, f"the fixed commands show the same as the broken ones ({shown!r}), so there's no visible bug")


__all__ = ["PROFILE", "check_card", "lint_code", "permission_problem", "run", "unstable"]

if __name__ == "__main__":  # a quick look: python3 scripts/oscheck.py 'touch a\nstat -c %A a'
    import json
    import sys

    print(json.dumps(run(Path("."), {}, sys.argv[1].replace("\\n", "\n")).__dict__, indent=1, ensure_ascii=False))
