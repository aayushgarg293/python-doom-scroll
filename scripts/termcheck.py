"""Run and check shell cards: packs with "runner": "shell" (Git & the terminal).

A shell card's `code` is a few commands, one per line, as you'd type them (the
app draws the `$ ` prompt; the stored code has none). The checker runs them the
way a learner would see them:

  * in a fresh temporary folder holding a home folder for Riya. `HOME` points
    there, so `~`, `cd` and `git config --global` stay inside it. Paths the code
    names as /home/riya/... are sent there, and the temporary folder's path is
    taken out of the output again, so output reads /home/riya/chai-shop;
  * after the card's starting point: a shared setup (`start`, a script in the
    pack's setups/ folder that pack.json lists), then the card's own hidden
    `setup` commands, both in a strict bash that stops at the first failing
    line. The card's commands start in the folder the setup ended in. Without
    either, they start in an empty home folder (plus the card's `files`);
  * in an interactive bash inside a pseudo-terminal 80 columns wide. Without a
    terminal `ls` prints one name per line and bash words its errors
    differently ("bash: line 1: cd: ..."), so a pipe would show things a
    learner never sees. Normal output and error messages arrive together, in
    the order the terminal shows them;
  * with Git pinned down: a .gitconfig with a fixed name, email and default
    branch, no system config, no pager, no colours, no editor (GIT_EDITOR=true:
    like saving and closing it at once), and fixed dates: the first git command
    runs at 2026-01-05 10:00 UTC and each one after it a minute later, so commit
    order is what a learner gets;
  * as an ordinary user. Started as root (as in some containers), the checker
    runs the setup and the card as `nobody` instead, since root skips
    questions a learner gets, such as rm's "remove write-protected regular
    file?" for Git's read-only history files.

The terminal's text is then cleaned: carriage-return redraws keep their last
state, Git's progress lines are dropped (their speeds change every run, their
wording between Git versions), so is the "Waiting for your editor" hint a
real terminal erases, and line-end spaces go. Every real object id in
the card's repos (commits, files) is masked as ●●●●●●●, since a learner's ids
differ. Any other 7-40 character run of hex digits is refused, in output and in
the card's text alike.

Refused in code: a `$` prompt, blank lines, `\\` line breaks and heredocs (one
command per line), editors, anything reaching outside the card's folder (sudo,
other absolute paths, rm on / ~ or .., the network) and commands whose output
depends on the machine (whoami, date, ls -l, git --version, ...).
"""

from __future__ import annotations

import fcntl
import json
import os
import re
import select
import shutil
import signal
import struct
import subprocess
import tempfile
import termios
import time
from dataclasses import dataclass, field
from pathlib import Path

SHOWN_HOME = "/home/riya"
GIT_NAME = "Riya Sharma"
GIT_EMAIL = "riya@example.com"
CLOCK_START = 1767607200  # 2026-01-05 10:00:00 UTC
CLOCK_STEP = 60  # each git command runs a minute after the one before
COLUMNS, ROWS = 80, 50
RUN_TIMEOUT_SECONDS = 10
TIMED_OUT, SETUP_FAILED = -1, -2  # Run.status when the card never finished
MASK = "●"
SEEN_IDS = ".card-ids"  # ids the git wrapper noted, one per line
SCENE_MAX_WORDS = 16
PROMPT_MAX_CHARS = 4

# Root skips questions a learner would get (rm on Git's read-only files), so
# when the checker runs as root, cards run as this ordinary user instead.
CARD_UID = CARD_GID = 65534 if os.geteuid() == 0 else None

REAL_GIT = shutil.which("git") or "/usr/bin/git"
BASH = shutil.which("bash") or "/bin/bash"

# Git's progress meters: speeds and counts that change between runs and versions.
PROGRESS = re.compile(
    r"^(remote: )?(Enumerating objects|Counting objects|Compressing objects|Writing objects|Receiving objects|"
    r"Resolving deltas|Unpacking objects|Delta compression using|Total \d+ \(delta)"
)
# Git shows this while an editor is open, and erases it when the editor closes. On our
# plain terminal it can't erase it, so the checker does.
EDITOR_HINT = "hint: Waiting for your editor to close the file..."
HEX_RUN = re.compile(r"(?<![0-9A-Za-z])[0-9a-f]{7,40}(?![0-9A-Za-z])")
ANSI = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")

# Commands a card may not run: they reach outside its folder or print what differs per machine.
BANNED_WORDS = {
    "sudo": "cards never need sudo",
    "su": "cards never switch user",
    "curl": "cards never reach the network",
    "wget": "cards never reach the network",
    "ssh": "cards never reach the network",
    "scp": "cards never reach the network",
    "nano": "a card can't open an editor",
    "vim": "a card can't open an editor",
    "vi": "a card can't open an editor",
    "emacs": "a card can't open an editor",
    "code": "a card can't open an editor",
    "less": "a card can't open a pager",
    "more": "a card can't open a pager",
    "whoami": "its output depends on the machine",
    "hostname": "its output depends on the machine",
    "date": "its output changes every run",
    "env": "it would show the checker's own settings",
    "printenv": "it would show the checker's own settings",
    "uname": "its output depends on the machine",
    "history": "the checker's shell has no history to show",
    "clear": "it prints control codes, not text",
    "which": "the folder it names depends on the machine",
    "man": "a card can't open a pager",
    "ps": "its output depends on the machine",
    "top": "it fills the screen and keeps running",
    "df": "its output depends on the machine",
    "du": "sizes on disk depend on the machine",
}
WORD = re.compile(r"(?:^|[;&|]\s*|\$\(\s*)([A-Za-z][\w.-]*)")
URL = re.compile(r"\b(?:https?|ftp|ssh|git)://|\bgit@[\w.-]+:")


# ---------------------------------------------------------------- linting


def history_bang(line: str) -> bool:
    """True if a real (interactive) terminal would read a ! in this line as a history shortcut.
    The checker runs code with bash -c, where that never happens, so it can only refuse it."""
    in_single = in_double = False
    i = 0
    while i < len(line):
        ch = line[i]
        if ch == "\\" and not in_single:
            i += 2
            continue
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single:
            in_double = not in_double
        elif ch == "!" and not in_single:
            after = line[i + 1 : i + 2]
            if after and after not in " \t=(" and not (in_double and after == '"'):
                return True
        i += 1
    return False


def lint_code(code: str, *, typed: bool = True) -> list[str]:
    """Problems with commands a card runs. `typed` code is shown and typed by the learner,
    so it must also look like one command per line; hidden setup only gets the safety rules."""
    problems: list[str] = []
    lines = code.split("\n")
    for n, line in enumerate(lines, 1):
        stripped = line.strip()
        if typed:
            if not stripped:
                problems.append(f"line {n} is blank: each line is one command you type")
                continue
            if stripped.startswith("$"):
                problems.append(f"line {n} starts with $: the app draws the prompt, the stored code has none")
            if stripped.endswith("\\"):
                problems.append(f"line {n} ends with \\: keep each command on one line")
            if "<<" in stripped:
                problems.append(f"line {n} uses a heredoc (<<): keep each command on one line")
            if stripped.startswith("#"):
                problems.append(f"line {n} is a comment: put explanations in the card's text")
            if history_bang(stripped):
                problems.append(f"line {n}: a real terminal reads this ! as a history shortcut "
                                "(bash: ...: event not found); put the text in single quotes")
            if re.search(r"(?:^|[;&|]\s*)find\s", stripped) and not re.search(r"\|\s*(?:sort|wc)\b", stripped):
                problems.append(f"line {n}: find lists files in the disk's own order, which differs "
                                "between computers; end the line with | sort (or count them with | wc)")
            if re.search(r"(?:^|[;&|]\s*)sed\s+(?:-\w*\s+)*-\w*i", stripped):
                problems.append(f"line {n}: sed -i works differently on a Mac; print the change, or save it with > to a new file")
            if re.search(r"(?:^|[;&|]\s*)stat\s", stripped):
                problems.append(f"line {n}: stat takes different options on a Mac; show permissions with ls -l | cut -c1-10")
            if re.search(r"\$\{?PATH\b", stripped):
                problems.append(f"line {n}: $PATH lists this computer's own folders, which differ on every machine")
        for word in WORD.findall(stripped):
            reason = BANNED_WORDS.get(word)
            if reason:
                problems.append(f"line {n} runs {word}: {reason}")
        if URL.search(stripped):
            problems.append(f"line {n} names a URL: remotes are always local folders")
        if re.search(r"(?:^|\s)ls\s+(?:-\w*l|--format)", stripped) and not re.search(r"\|\s*cut\s+-c\s*1-10\b", stripped):
            problems.append(f"line {n}: ls -l shows owners, sizes and dates that differ on every machine; "
                            "show just the permissions with | cut -c1-10")
        if re.search(r"\bgit\s+(?:--version|version)\b", stripped):
            problems.append(f"line {n}: git --version prints a different number on every machine")
        for path in re.findall(r"(?:^|[\s=:'\"<>])(/[^\s'\";|&)<>]*)", stripped):
            if path == "/dev/null" and not typed:
                continue  # hidden code may throw output away; a learner never types it
            if not (path == SHOWN_HOME or path.startswith(SHOWN_HOME + "/")):
                problems.append(f"line {n} names {path}: cards stay inside {SHOWN_HOME}")
        if re.search(r"\brm\b[^;&|]*?\s(?:/|~|~/|\.\.|\.\./?|\*|/home/riya/?)(?:\s|$)", stripped + " "):
            problems.append(f"line {n}: rm on /, ~, .. or * is never shown, even as a warning")
    return problems


def hex_runs(text: str) -> list[str]:
    """Runs of hex digits that look like a commit id: 7-40 long, with a digit and a letter."""
    return [m for m in HEX_RUN.findall(text) if re.search(r"\d", m) and re.search(r"[a-f]", m)]


# ---------------------------------------------------------------- running


@dataclass
class Run:
    status: int  # exit status of the card's commands (128 + n if signal n ended it); TIMED_OUT, SETUP_FAILED
    output: str  # the cleaned terminal text
    problems: list[str] = field(default_factory=list)  # setup failures, leftover hashes, colour codes...


def _write_home(root: Path) -> Path:
    home = root / SHOWN_HOME.lstrip("/")
    home.mkdir(parents=True)
    (home / ".gitconfig").write_text(
        f"[user]\n\tname = {GIT_NAME}\n\temail = {GIT_EMAIL}\n[init]\n\tdefaultBranch = main\n", encoding="utf-8"
    )
    tools = root / ".card-bin"
    tools.mkdir()
    clock = root / ".card-clock"
    clock.write_text("0", encoding="utf-8")
    seen = root / SEEN_IDS
    seen.write_text("", encoding="utf-8")
    # A stand-in git that steps the clock a minute per command, runs the real one, then
    # notes every id it could have shown: stored objects, and the files in the work tree
    # (git diff names an edited file's id before Git stores it). So ids stay masked even
    # if the card later edits the file or deletes the repo.
    wrapper = tools / "git"
    wrapper.write_text(
        "#!/bin/bash\n"
        f"n=$(( $(cat '{clock}') + 1 ))\n"
        f"echo \"$n\" > '{clock}'\n"
        f"stamp=\"$(( {CLOCK_START} + (n - 1) * {CLOCK_STEP} )) +0000\"\n"
        "export GIT_AUTHOR_DATE=\"$stamp\" GIT_COMMITTER_DATE=\"$stamp\"\n"
        f"'{REAL_GIT}' \"$@\"\n"
        "status=$?\n"
        "{\n"
        f"  '{REAL_GIT}' cat-file --batch-all-objects --batch-check='%(objectname)'\n"
        f"  top=$('{REAL_GIT}' rev-parse --show-toplevel) &&\n"
        f"    '{REAL_GIT}' -C \"$top\" ls-files -z -c -o | (cd \"$top\" && xargs -0 -r '{REAL_GIT}' hash-object --)\n"
        f"}} >> '{seen}' 2>/dev/null\n"
        "exit $status\n",
        encoding="utf-8",
    )
    wrapper.chmod(0o755)
    return home


def _as_card_user() -> dict:
    """subprocess arguments that run a command as the card's ordinary user."""
    if CARD_UID is None:
        return {}
    return {"user": CARD_UID, "group": CARD_GID, "extra_groups": []}


def _hand_over(root: Path) -> None:
    """Give the card's folder to the ordinary user the card runs as."""
    if CARD_UID is None:
        return
    for path in [root, *root.rglob("*")]:
        os.chown(path, CARD_UID, CARD_GID, follow_symlinks=False)


def _env(root: Path, home: Path) -> dict[str, str]:
    return {
        "HOME": str(home),
        "PATH": f"{root / '.card-bin'}:/usr/local/bin:/usr/bin:/bin",
        "USER": "riya",
        "LOGNAME": "riya",
        "SHELL": "/bin/bash",
        "LANG": "C.UTF-8",
        "LC_ALL": "C.UTF-8",
        "TZ": "UTC",
        "TERM": "dumb",
        "PAGER": "cat",
        "GIT_PAGER": "cat",
        "GIT_EDITOR": "true",
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_TERMINAL_PROMPT": "0",
        "HISTFILE": str(root / ".card-history"),
    }


def _to_real(code: str, home: Path) -> str:
    """/home/riya/... in a card means the card's own home folder."""
    return re.sub(re.escape(SHOWN_HOME) + r"(?=/|\b|$)", str(home), code)


def _run_in_terminal(code: str, cwd: Path, env: dict[str, str]) -> tuple[int, bytes]:
    master, slave = os.openpty()
    fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLUMNS, 0, 0))
    attrs = termios.tcgetattr(slave)
    attrs[3] &= ~termios.ECHO  # nothing is typed, but never echo stray input
    termios.tcsetattr(slave, termios.TCSANOW, attrs)

    def become_terminal_owner() -> None:
        fcntl.ioctl(0, termios.TIOCSCTTY, 0)

    proc = subprocess.Popen(
        [BASH, "--norc", "--noprofile", "-i", "-c", code],
        stdin=slave,
        stdout=slave,
        stderr=slave,
        cwd=cwd,
        env=env,
        start_new_session=True,
        preexec_fn=become_terminal_owner,
        close_fds=True,
        **_as_card_user(),
    )
    os.close(slave)
    chunks: list[bytes] = []
    timed_out = False
    try:
        deadline = time.monotonic() + RUN_TIMEOUT_SECONDS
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
            except OSError:  # the terminal closed: everything has been read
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
        # Wait before closing the terminal: closing it hangs up (SIGHUP) a shell that
        # has finished writing but not yet exited.
        try:
            status = proc.wait(timeout=max(1.0, deadline - time.monotonic()) if not timed_out else None)
        except subprocess.TimeoutExpired:
            timed_out = True
            os.killpg(proc.pid, signal.SIGKILL)
            status = proc.wait()
        os.close(master)
    if timed_out:
        return TIMED_OUT, b"".join(chunks)
    return (128 - status if status < 0 else status), b"".join(chunks)


def clean(raw: str, root: Path) -> str:
    """The terminal's text as a learner reads it."""
    text = raw.replace("\r\n", "\n")
    lines = []
    for line in text.split("\n"):
        if "\r" in line:  # a redraw: what's left on screen is the last version
            line = [part for part in line.split("\r") if part][-1] if line.strip("\r") else ""
        if PROGRESS.match(line) or line.strip() == EDITOR_HINT:
            continue
        lines.append(line.expandtabs(8).rstrip())  # a terminal shows a tab as spaces to the next 8th column
    text = "\n".join(lines).rstrip("\n")
    text = text.replace(str(root), "")
    return text


def object_ids(root: Path) -> set[str]:
    """Every object id in every repo under root (commits, trees, files), and every id
    the git wrapper noted while the card ran."""
    seen = root / SEEN_IDS
    ids: set[str] = set(seen.read_text(encoding="utf-8").split()) if seen.exists() else set()
    for head in root.rglob("HEAD"):
        git_dir = head.parent
        if not (git_dir / "objects").is_dir() or not (git_dir / "refs").is_dir():
            continue
        done = subprocess.run(
            # safe.directory: the repo may belong to the card's user, not to us
            [REAL_GIT, "-c", "safe.directory=*", f"--git-dir={git_dir}", "cat-file", "--batch-all-objects", "--batch-check=%(objectname)"],
            capture_output=True,
            text=True,
            env={"PATH": "/usr/bin:/bin", "GIT_CONFIG_NOSYSTEM": "1", "HOME": str(root)},
        )
        ids.update(done.stdout.split())
    return ids


def mask_ids(text: str, ids: set[str]) -> str:
    def swap(m: re.Match) -> str:
        token = m.group(0)
        return MASK * len(token) if any(i.startswith(token) for i in ids) else token

    return re.sub(r"(?<![0-9A-Za-z])[0-9a-f]{7,40}(?![0-9A-Za-z])", swap, text)


def setup_script(pack_dir: Path, card: dict) -> str:
    parts = []
    start = card.get("start")
    if isinstance(start, str):
        parts.append((pack_dir / "setups" / f"{start}.sh").read_text(encoding="utf-8"))
    if isinstance(card.get("setup"), str):
        parts.append(card["setup"])
    return "\n".join(parts)


def run(pack_dir: Path, card: dict, code: str) -> Run:
    """Run `code` (the card's code, fix or proof) from the card's starting point."""
    with tempfile.TemporaryDirectory(prefix="card-") as folder:
        root = Path(folder).resolve()
        home = _write_home(root)
        env = _env(root, home)
        files = card.get("files")
        if isinstance(files, dict):
            for name, contents in files.items():
                if isinstance(name, str) and isinstance(contents, str) and re.match(r"^[\w][\w.-]*$", name):
                    (home / name).write_text(contents, encoding="utf-8")
        _hand_over(root)
        cwd = home
        setup = setup_script(pack_dir, card)
        if setup.strip():
            where_file = root / ".card-cwd"
            done = subprocess.run(
                [BASH, "--norc", "--noprofile", "-euo", "pipefail", "-c", _to_real(setup, home) + f"\npwd > '{where_file}'\n"],
                cwd=home,
                env=env,
                capture_output=True,
                text=True,
                timeout=RUN_TIMEOUT_SECONDS,
                **_as_card_user(),
            )
            if done.returncode != 0:
                last = (done.stderr.strip().splitlines() or [f"exit {done.returncode}"])[-1]
                return Run(SETUP_FAILED, "", [f"the setup failed: {clean(last, root)}"])
            cwd = Path(where_file.read_text(encoding="utf-8").strip())
        status, raw = _run_in_terminal(_to_real(code, home), cwd, env)
        text = clean(raw.decode("utf-8", errors="replace"), root)
        problems = []
        if ANSI.search(text) or "\x1b" in text:
            problems.append("the output has colour or control codes")
        text = mask_ids(text, object_ids(root))
        for leftover in hex_runs(text):
            problems.append(f"the output shows {leftover!r}, which looks like a commit id")
        if str(root) in text or "card-" in text and "/tmp" in text:
            problems.append("the output shows the checker's temporary folder")
        if status == TIMED_OUT:
            problems.append(f"timed out after {RUN_TIMEOUT_SECONDS}s (waiting for typing, or an editor?)")
        if "syntax error: unexpected end of file" in text:
            problems.append("an unfinished if, for or while: a real terminal shows a > prompt and waits "
                            "for the rest, it never prints this error")
        lines = code.split("\n")
        if "syntax error" in text and len(lines) > 1 and "syntax error" in run(pack_dir, card, "\n".join(lines[:-1])).output:
            problems.append("a syntax error stops every line after it here, but a real terminal would carry "
                            "on with the next line: put the broken line last")
        return Run(status, text, problems)


# ---------------------------------------------------------------- checking


def check_manifest(pack_dir: Path, pack: dict, report, where_pack: str) -> set[str]:
    """pack.json's `prompt` and `setups`; every setup script exists and runs. Returns the setup ids."""
    prompt = pack.get("prompt")
    if prompt is not None and (not isinstance(prompt, str) or not prompt.strip() or len(prompt) > PROMPT_MAX_CHARS):
        report.error(where_pack, f"'prompt' must be short text like \"$ \" (at most {PROMPT_MAX_CHARS} characters)")
    setups = pack.get("setups", [])
    ids: set[str] = set()
    if not isinstance(setups, list) or not all(isinstance(s, dict) for s in setups):
        report.error(where_pack, "'setups' must be a list of {\"id\", \"says\"}")
        return ids
    for s in setups:
        sid, says = s.get("id"), s.get("says")
        if not isinstance(sid, str) or not re.match(r"^[a-z0-9-]+$", sid):
            report.error(where_pack, f"setup id {sid!r} must be lower-case words joined by -")
            continue
        if sid in ids:
            report.error(where_pack, f"two setups are called {sid!r}")
        ids.add(sid)
        if not isinstance(says, str) or not says.strip():
            report.error(where_pack, f"setup {sid!r} needs 'says': the line a card shows instead of the setup")
        elif len(says.split()) > SCENE_MAX_WORDS:
            report.error(where_pack, f"setup {sid!r}: 'says' has {len(says.split())} words (max {SCENE_MAX_WORDS})")
        script = pack_dir / "setups" / f"{sid}.sh"
        if not script.exists():
            report.error(where_pack, f"setup {sid!r} has no setups/{sid}.sh")
            continue
        for problem in lint_code(script.read_text(encoding="utf-8"), typed=False):
            report.error(f"{script.relative_to(pack_dir.parent.parent.parent)}", problem)
        result = run(pack_dir, {"start": sid}, "pwd")
        for problem in result.problems:
            report.error(f"setups/{sid}.sh", problem)
    folder = pack_dir / "setups"
    if folder.is_dir():
        for script in sorted(folder.glob("*.sh")):
            if script.stem not in ids:
                report.error(where_pack, f"setups/{script.name} isn't listed in 'setups'")
    return ids


def shown_text(card: dict) -> list[tuple[str, str]]:
    out = []
    for name in ("hook", "body", "explanation", "output", "answer", "note", "scene", "quirk", "code", "fix"):
        if isinstance(card.get(name), str):
            out.append((name, card[name]))
    for o in card.get("options") or []:
        if isinstance(o, str):
            out.append(("options", o))
    for name, contents in (card.get("files") or {}).items() if isinstance(card.get("files"), dict) else []:
        if isinstance(contents, str):
            out.append((f"files[{name}]", contents))
    return out


def check_fields(card: dict, where: str, setups: set[str], report) -> None:
    """Shell-only rules for a card's fields."""
    for name in ("error", "stdin", "seed"):
        if name in card:
            report.error(where, f"'{name}' isn't for shell cards: the output shows error messages as the terminal does")
    start = card.get("start")
    if start is not None and start not in setups:
        report.error(where, f"start {start!r} isn't one of pack.json's setups ({sorted(setups)})")
    if "setup" in card and "scene" not in card:
        report.error(where, "a card with a hidden 'setup' needs a 'scene': the line that says where you are")
    if "scene" in card and "setup" not in card and "start" not in card:
        report.error(where, "'scene' describes a setup: this card has no 'setup' or 'start'")
    scene = card.get("scene")
    if isinstance(scene, str) and len(scene.split()) > SCENE_MAX_WORDS:
        report.error(where, f"scene has {len(scene.split())} words (max {SCENE_MAX_WORDS})")
    if "files" in card and "start" in card:
        report.error(where, "'files' and 'start' don't mix: put the files in the setup")
    plain = [(n, card.get(n)) for n in ("hook", "explanation", "note", "scene", "quirk")]
    if card.get("type") in ("quiz", "truefalse"):
        plain += [("options", o) for o in card.get("options") or []] + [("answer", card.get("answer"))]
    for name, text in plain:
        if isinstance(text, str) and ("`" in text or "**" in text):
            report.error(where, f"{name} has a ` or **: only 'body' is drawn with markdown, so it would show as is")
    for name, text in shown_text(card):
        for run_ in hex_runs(text):
            report.error(where, f"{name} shows {run_!r}, which looks like a commit id: learners' ids differ ({MASK * 7} instead)")
    for name in ("code", "fix", "proof"):
        if isinstance(card.get(name), str):
            for problem in lint_code(card[name], typed=name != "proof"):
                report.error(where, f"{name}: {problem}")
    if isinstance(card.get("setup"), str):
        for problem in lint_code(card["setup"], typed=False):
            report.error(where, f"setup: {problem}")


def _report_run(result: Run, where: str, report, label: str = "") -> bool:
    for problem in result.problems:
        report.error(where, f"{label}{problem}")
    return result.status not in (-1, -2)


def check_card(card: dict, where: str, pack_dir: Path, setups: set[str], report, show: bool) -> None:
    check_fields(card, where, setups, report)
    if card.get("start") is not None and card.get("start") not in setups:
        return
    ctype = card.get("type")
    code = card.get("code")
    if isinstance(code, str):
        first = run(pack_dir, card, code)
        if show:
            print(f"--- {where}\n{first.output}")
        if not _report_run(first, where, report):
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
            if _report_run(fixed, where, report, "the fix: ") and fixed.output == shown:
                report.error(where, f"the fixed commands show the same as the broken ones ({shown!r}), so there's no visible bug")
    proof = card.get("proof")
    if isinstance(proof, str):
        result = run(pack_dir, card, proof)
        if _report_run(result, where, report, "proof: ") and result.output != card.get("answer"):
            report.error(where, f"proof showed {result.output!r}, but the card's answer is {card.get('answer')!r}")


def coreutils_problem() -> str | None:
    """Cards show GNU coreutils' messages (Git Bash, most Linux). Other coreutils, like the uutils that
    Ubuntu 26.04 ships, word errors differently and print some in a different order."""
    try:
        done = subprocess.run(["ls", "--version"], capture_output=True, text=True,
                              env={"PATH": "/usr/local/bin:/usr/bin:/bin", "LC_ALL": "C.UTF-8"})
    except OSError as exc:
        return f"can't run ls: {exc}"
    first = (done.stdout.splitlines() or [""])[0]
    if "GNU coreutils" not in first:
        return (f"shell cards are checked against GNU coreutils, but ls here is {first or 'unknown'!r}. "
                "Run the checker on a system with GNU coreutils (CI pins ubuntu-24.04).")
    return None


def git_version() -> str:
    done = subprocess.run([REAL_GIT, "--version"], capture_output=True, text=True)
    return done.stdout.strip()


__all__ = ["check_card", "check_manifest", "coreutils_problem", "lint_code", "hex_runs", "run", "clean", "mask_ids", "git_version"]

if __name__ == "__main__":  # a quick look: python3 scripts/termcheck.py 'pwd\nls -a'
    import sys

    print(json.dumps(run(Path("."), {}, sys.argv[1].replace("\\n", "\n")).__dict__, indent=1, ensure_ascii=False))
