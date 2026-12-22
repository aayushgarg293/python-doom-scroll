"""Tests for the shell card checker (scripts/termcheck.py).

Run: python3 -m unittest discover -s scripts -p 'test_*.py'

Each test runs real commands the way a shell card does, or hands the checker a
small card and looks for the error it should (or shouldn't) raise.
"""

from __future__ import annotations

import unittest
from pathlib import Path

import termcheck

ROOT = Path(__file__).resolve().parent.parent
GIT_PACK = ROOT / "content" / "packs" / "git"
SETUPS = {p.stem for p in (GIT_PACK / "setups").glob("*.sh")}


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, where: str, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(msg)


def shown(code: str, **card) -> str:
    result = termcheck.run(GIT_PACK, card, code)
    assert not result.problems, result.problems
    return result.output


def errors(card: dict) -> list[str]:
    report = Report()
    termcheck.check_card({"id": "git-test-001", "topic": "pwd", "level": 1, "hook": "h", **card}, "t", GIT_PACK, SETUPS, report, False)
    return report.errors


class LooksLikeATerminal(unittest.TestCase):
    def test_home_is_riyas(self) -> None:
        self.assertEqual(shown("pwd"), "/home/riya")
        self.assertEqual(shown("mkdir shop\ncd ~/shop\npwd"), "/home/riya/shop")
        self.assertEqual(shown("mkdir shop\ncd /home/riya/shop\npwd"), "/home/riya/shop")

    def test_ls_prints_columns_like_a_terminal(self) -> None:
        self.assertEqual(shown("touch menu.txt prices.txt\nmkdir bills\nls"), "bills  menu.txt  prices.txt")

    def test_tabs_become_spaces(self) -> None:
        self.assertNotIn("\t", shown("touch a.txt bb.txt chai.txt samosa.txt\nmkdir shop\nls"))

    def test_bash_words_errors_as_in_a_terminal(self) -> None:
        self.assertEqual(shown("cd menu"), "bash: cd: menu: No such file or directory")
        self.assertEqual(shown("cat menu.txt"), "cat: menu.txt: No such file or directory")

    def test_output_and_errors_keep_their_order(self) -> None:
        self.assertEqual(shown("echo one\ncat nope\necho two"), "one\ncat: nope: No such file or directory\ntwo")

    def test_files_are_there_first(self) -> None:
        self.assertEqual(shown("cat menu.txt", files={"menu.txt": "chai\nsamosa\n"}), "chai\nsamosa")

    def test_hidden_files_include_the_git_config(self) -> None:
        self.assertEqual(shown("ls -a"), ".  ..  .gitconfig")

    def test_a_signal_is_not_a_timeout(self) -> None:
        result = termcheck.run(GIT_PACK, {}, "echo bye\nkill -KILL $$")
        self.assertEqual((result.status, result.output, result.problems), (128 + 9, "bye", []))

    def test_never_runs_as_root(self) -> None:
        # Root skips questions a learner gets, such as rm's "remove write-protected file?"
        self.assertNotEqual(shown("id -u"), "0")
        self.assertNotEqual(shown("cat who.txt", setup="id -u > who.txt"), "0")


class PinsGitDown(unittest.TestCase):
    def test_commit_ids_are_masked(self) -> None:
        out = shown("git commit -q --allow-empty -m one\ngit log --oneline", start="shop-one-commit")
        self.assertEqual(out, "●●●●●●● (HEAD -> main) one\n●●●●●●● Add menu")

    def test_commit_summary_is_masked(self) -> None:
        out = shown("echo vada >> menu.txt\ngit commit -am 'Add vada'", start="shop-one-commit")
        self.assertTrue(out.startswith("[main ●●●●●●●] Add vada"), out)

    def test_diff_of_an_unsaved_edit_is_masked(self) -> None:
        # the edited file's id isn't stored in the repo yet
        out = shown("echo vada >> menu.txt\ngit diff", start="shop-one-commit")
        self.assertIn("index ●●●●●●●..●●●●●●● 100644", out)

    def test_ids_stay_masked_after_the_repo_is_gone(self) -> None:
        out = shown("git commit -q --allow-empty -m one\ngit log --oneline -1\ncd ..\nrm -rf chai-shop",
                    start="shop-one-commit")
        self.assertEqual(out, "●●●●●●● (HEAD -> main) one")

    def test_git_keeps_its_exit_status(self) -> None:
        self.assertEqual(shown("git commit -q -m nothing\necho $?", start="shop-one-commit").splitlines()[-1], "1")

    def test_name_email_and_branch(self) -> None:
        self.assertEqual(shown("git log --format='%an <%ae>' -1\ngit branch --show-current", start="shop-one-commit"),
                         "Riya Sharma <riya@example.com>\nmain")

    def test_each_git_command_is_a_minute_later(self) -> None:
        # (--date=iso-strict is no good here: Git 2.56 writes UTC as Z, older Gits as +00:00.)
        out = shown("git log --format=%ad --date=format:'%Y-%m-%d %H:%M'", start="shop-two-commits")
        self.assertEqual(out, "2026-01-05 10:03\n2026-01-05 10:02")

    def test_push_shows_no_progress_lines(self) -> None:
        out = shown("echo vada >> menu.txt\ngit commit -qam 'Add vada'\ngit push", start="shop-with-server")
        self.assertEqual(out, "To ../server.git\n   ●●●●●●●..●●●●●●●  main -> main")

    def test_merge_never_waits_for_an_editor(self) -> None:
        out = shown("echo lassi > drinks.txt\ngit add .\ngit commit -qm 'Add drinks'\ngit merge -q menu\ngit log --format=%s -1",
                     start="shop-menu-branch")
        self.assertEqual(out, "Merge branch 'menu'")

    def test_same_output_every_run(self) -> None:
        code = "git log --oneline --graph --all"
        self.assertEqual(shown(code, start="shop-menu-branch"), shown(code, start="shop-menu-branch"))


class Lint(unittest.TestCase):
    def assertRefused(self, code: str, words: str) -> None:
        problems = termcheck.lint_code(code)
        self.assertTrue(any(words in p for p in problems), problems)

    def test_refuses(self) -> None:
        self.assertRefused("$ pwd", "starts with $")
        self.assertRefused("pwd\n\nls", "blank")
        self.assertRefused("sudo ls", "sudo")
        self.assertRefused("cat /etc/passwd", "stay inside")
        self.assertRefused("cd /", "stay inside")
        self.assertRefused("rm -rf ~", "rm on")
        self.assertRefused("rm -r ..", "rm on")
        self.assertRefused("git clone https://github.com/x/y", "URL")
        self.assertRefused("ls -l", "ls -l")
        self.assertRefused("git --version", "different number")
        self.assertRefused("whoami", "machine")
        self.assertRefused("echo hi \\", "one line")
        self.assertRefused("nano menu.txt", "editor")
        self.assertRefused("cat menu.txt >/etc/menu", "stay inside")
        self.assertRefused("git log >/dev/null", "stay inside")  # a learner never types it
        self.assertRefused('echo "#!/bin/bash" > open.sh', "history shortcut")
        self.assertRefused("echo Hi!there", "history shortcut")
        self.assertRefused("git commit -m \"Fix!!\"", "history shortcut")
        self.assertRefused('find . -name "*.txt"', "| sort")
        self.assertRefused("cd shop ; find .", "| sort")
        self.assertRefused("which ls", "machine")
        self.assertRefused("ls -l | head -1", "cut -c1-10")
        self.assertRefused("sed -i s/chai/tea/ menu.txt", "Mac")
        self.assertRefused("sed -n -i 1p menu.txt", "Mac")
        self.assertRefused("stat -c %A menu.txt", "Mac")
        self.assertRefused("echo $PATH", "PATH")
        self.assertRefused('echo "${PATH}"', "PATH")

    def test_syntax_errors_as_a_terminal_shows_them(self) -> None:
        unfinished = termcheck.run(GIT_PACK, {}, "if [ -f menu.txt ]; then echo found")
        self.assertTrue(any("> prompt" in p for p in unfinished.problems), unfinished.problems)
        early = termcheck.run(GIT_PACK, {}, "for day in mon; echo $day; done\necho after")
        self.assertTrue(any("put the broken line last" in p for p in early.problems), early.problems)
        last = termcheck.run(GIT_PACK, {}, "echo before\nfor day in mon; echo $day; done")
        self.assertEqual(last.problems, [], last.output)

    def test_hidden_code_may_drop_output(self) -> None:
        for code in ("git log >/dev/null 2>&1", "git log 2> /dev/null"):
            self.assertEqual(termcheck.lint_code(code, typed=False), [], code)

    def test_allows(self) -> None:
        for code in ("cd ~/chai-shop", "cat /home/riya/menu.txt", "rm -r old-menus", "git push -u origin main",
                     "echo \"date night\" > plans.txt", "ls -a", "git log --format=%s", "cp menu.txt ../",
                     "echo '#!/bin/bash' > open.sh", 'echo "Shop open!"', "[ ! -f menu.txt ] && echo gone",
                     "[ 1 != 2 ] && echo yes", 'find . -name "*.txt" | sort', 'find . -name "*.txt" | wc -l', "grep -c find notes.txt",
                     "ls -l open.sh | cut -c1-10", "sed s/chai/tea/ menu.txt", "sed 's/chai/tea/g' menu.txt > tea.txt",
                     "grep stat notes.txt", "echo $HOME"):
            self.assertEqual(termcheck.lint_code(code), [], code)

    def test_hex_runs(self) -> None:
        self.assertEqual(termcheck.hex_runs("[main 7e89b22] Add menu"), ["7e89b22"])
        self.assertEqual(termcheck.hex_runs("1048576 rows, defaced, ●●●●●●● ok"), [])


class Cards(unittest.TestCase):
    def test_a_right_card_passes(self) -> None:
        self.assertEqual(errors({"type": "syntax", "code": "mkdir shop\nls", "output": "shop", "body": "b"}), [])

    def test_wrong_output(self) -> None:
        self.assertTrue(any("but the card says" in e for e in errors({"type": "syntax", "code": "pwd", "output": "/home", "body": "b"})))

    def test_predict_answer(self) -> None:
        card = {"type": "predict", "code": "pwd", "options": ["/home/riya", "~"], "answer": "~", "explanation": "e"}
        self.assertTrue(any("answer" in e for e in errors(card)))

    def test_order_with_two_right_answers(self) -> None:
        card = {"type": "order", "code": "mkdir a\nmkdir b\nls", "output": "a  b", "explanation": "e"}
        self.assertTrue(any("can swap" in e for e in errors(card)))

    def test_bug_whose_fix_changes_nothing(self) -> None:
        card = {"type": "bug", "code": "mkdir a\nls", "fix": "mkdir  a\nls", "output": "a", "explanation": "e"}
        self.assertTrue(any("no visible bug" in e for e in errors(card)))

    def test_true_false_proof(self) -> None:
        card = {"type": "truefalse", "answer": "True", "explanation": "e", "start": "shop-new-repo",
                "proof": "[ -d .git ] && echo True || echo False"}
        self.assertEqual(errors(card), [])

    def test_a_hash_in_the_text_is_refused(self) -> None:
        card = {"type": "fact", "body": "Every commit has an id like 7e89b22."}
        self.assertTrue(any("commit id" in e for e in errors(card)))

    def test_setup_needs_a_scene(self) -> None:
        card = {"type": "syntax", "code": "ls", "output": "menu.txt", "body": "b", "setup": "touch menu.txt"}
        self.assertTrue(any("scene" in e for e in errors(card)))
        self.assertEqual(errors({**card, "scene": "There's an empty menu.txt here."}), [])

    def test_backticks_only_in_the_body(self) -> None:
        card = {"type": "syntax", "code": "echo hi", "output": "hi", "body": "Use `echo`.", "quirk": "On a Mac, `echo` too."}
        self.assertTrue(any("markdown" in e for e in errors(card)), errors(card))
        card.pop("quirk")
        self.assertEqual(errors(card), [])

    def test_unknown_start(self) -> None:
        self.assertTrue(any("isn't one of" in e for e in errors({"type": "syntax", "code": "ls", "body": "b", "start": "nope"})))

    def test_failing_setup(self) -> None:
        card = {"type": "syntax", "code": "ls", "body": "b", "setup": "cd nowhere", "scene": "s"}
        self.assertTrue(any("setup failed" in e for e in errors(card)))

    def test_no_error_field(self) -> None:
        card = {"type": "predict", "code": "cd x", "options": ["Error", "x"], "answer": "Error", "explanation": "e", "error": "x"}
        self.assertTrue(any("isn't for shell cards" in e for e in errors(card)))


if __name__ == "__main__":
    unittest.main()
