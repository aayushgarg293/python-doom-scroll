"""Tests for scripts/oscheck.py: the OS pack's command runner and its "nothing that changes" rules."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import oscheck
import termcheck

HERE = Path(".")


def shows(code: str, card: dict | None = None) -> str:
    return oscheck.run(HERE, card or {}, code).output


@unittest.skipIf(termcheck.coreutils_problem(), "needs GNU coreutils")
class Running(unittest.TestCase):
    def test_permissions_bite(self):
        self.assertIsNone(oscheck.permission_problem())
        self.assertEqual(shows("touch f\nchmod 000 f\ncat f"), "cat: f: Permission denied")

    def test_umask(self):
        self.assertEqual(shows("touch menu.txt\nstat -c %A menu.txt"), "-rw-r--r--")
        self.assertEqual(shows("mkdir shop\nstat -c %a shop"), "755")

    def test_files_and_scripts(self):
        card = {"files": {"run.sh": "echo hi\n"}}
        self.assertEqual(shows("./run.sh", card), "bash: ./run.sh: Permission denied")
        self.assertEqual(shows("chmod u+x run.sh\n./run.sh", card), "hi")

    def test_signals_and_exit_codes(self):
        self.assertEqual(shows("(sleep 30 & kill $!; wait $!; echo $?)"), "143")
        self.assertEqual(shows("(sleep 30 & kill -9 $!; wait $!; echo $?)"), "137")
        self.assertEqual(shows('bash -c "exit 3"; echo $?'), "3")
        self.assertEqual(shows("kill -l 15"), "TERM")

    def test_environment(self):
        self.assertEqual(shows("echo $HOME\necho $USER"), "/home/riya\nriya")
        self.assertEqual(shows("cat /proc/self/comm"), "cat")
        self.assertEqual(shows("echo $PATH"), "/usr/local/bin:/usr/bin:/bin")

    def test_links(self):
        self.assertEqual(shows("echo chai > a.txt\nln a.txt b.txt\nstat -c %h a.txt\nrm a.txt\ncat b.txt"), "2\nchai")
        self.assertEqual(shows("echo chai > a.txt\nln -s a.txt link\nrm a.txt\ncat link"), "cat: link: No such file or directory")

    def test_the_shell_stays_as_in_a_terminal(self):
        self.assertEqual(shows("ps -o comm="), "bash\nps")

    def test_background_job_line_is_refused(self):
        result = oscheck.run(HERE, {}, "(sleep 0.1 &)\nsleep 0.2 &\nwait")
        self.assertTrue(any("job-control" in p for p in result.problems), result.problems)


class Lint(unittest.TestCase):
    def ok(self, code: str) -> None:
        self.assertEqual(oscheck.lint_code(code), [], code)

    def refused(self, code: str, word: str) -> None:
        problems = oscheck.lint_code(code)
        self.assertTrue(any(word in p for p in problems), f"{code!r}: {problems}")

    def test_allowed(self):
        for code in ["stat -c %A notes.txt", "stat -c '%a %n' notes.txt", "kill -l 9", "kill -TERM $!",
                     "(sleep 30 & kill $!; wait $!; echo $?)", "cat /proc/self/comm", "grep Threads /proc/self/status",
                     "ls nowhere 2> /dev/null", "ps -o comm=", "echo $?", "type -t cd", "stat -c %h shop", "ls -a", "[ a -ef b ]",
                     "head -c 5 /dev/zero | wc -c", "head -c 8 /dev/urandom | wc -c"]:
            self.ok(code)

    def test_refused(self):
        self.refused("ps aux", "ps may only")
        self.refused("ps -o pid=", "ps may only")
        self.refused("echo $$", "$$")
        self.refused("echo $RANDOM", "$RANDOM")
        self.refused("echo ${PPID}", "PPID")
        self.refused("kill 1", "kill only")
        self.refused("kill -9 -1", "kill only")
        self.refused("stat notes.txt", "plain stat")
        self.refused("stat -c %y notes.txt", "%y")
        self.refused("stat -c %i notes.txt", "inode")
        self.refused("ls -i", "ls -i")
        self.refused("ls -ai shop", "ls -i")
        self.refused("ls --inode", "ls -i")
        self.refused("free -h", "free")
        self.refused("uptime", "uptime")
        self.refused("cat /proc/1/status", "/proc/1/status")
        self.refused("cat /proc/self/maps", "only /proc/self")
        self.refused("ls -l", "ls -l")
        self.refused("date", "date")


class Unstable(unittest.TestCase):
    def test_refused_output(self):
        for text in ["[1] 4242", "[1]+  Terminated              sleep 30", "  PID TTY          TIME CMD",
                     "12 bash\n13 ps", "10:42", "2026-12-17", "Dec 17", "/proc/4242/status", "8192 kB", "1.5G",
                     "Pid:\t4242"]:
            self.assertTrue(oscheck.unstable(text), text)

    def test_fine_output(self):
        for text in ["143", "-rw-r--r--", "TERM", "cat: f: Permission denied", "3 menu.txt", "/home/riya", "1024", "4096\n1024\nff", "0\n10\nThreads:        1"]:
            self.assertEqual(oscheck.unstable(text), [], text)


if __name__ == "__main__":
    unittest.main()
