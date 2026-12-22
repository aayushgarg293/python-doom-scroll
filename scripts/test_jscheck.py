"""Tests for the JavaScript side of the card checker (scripts/verify_cards.py).

Run: python3 -m unittest discover -s scripts -p 'test_*.py'

Each test hands the checker a small JavaScript card, runs it with real Node,
and looks for the error it should (or shouldn't) raise.
"""

from __future__ import annotations

import unittest

import verify_cards as vc

JS = vc.RUNNERS["javascript"]


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, where: str, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(msg)


def check(**card) -> list[str]:
    card = {"id": "t", "topic": "basics", "level": 1, "hook": "h", **card}
    report = Report()
    vc.check_code(card, "t", JS, report, show=False)
    vc.check_proof(card, "t", JS, report)
    vc.check_runner_fields(card, "t", "javascript", report)
    return report.errors


def syntax(code: str, output: str, **extra) -> list[str]:
    return check(type="syntax", code=code, output=output, body="b", **extra)


def predict(code: str, answer: str, **extra) -> list[str]:
    options = [answer, "something else"]
    return check(type="predict", code=code, options=options, answer=answer, explanation="e", **extra)


def has(errors: list[str], words: str) -> bool:
    return any(words in e for e in errors)


@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class Output(unittest.TestCase):
    def test_a_good_card_passes(self):
        self.assertEqual(syntax("const chaiCount = 2;\nconsole.log(chaiCount);", "2"), [])

    def test_wrong_output(self):
        self.assertTrue(has(syntax("console.log(7 / 2);", "3"), "Node printed '3.5'"))

    def test_output_is_exactly_what_node_prints(self):
        self.assertEqual(syntax("console.log([1, 2, 3]);", "[ 1, 2, 3 ]"), [])
        self.assertEqual(syntax("console.log({ name: 'Riya' });", "{ name: 'Riya' }"), [])
        self.assertEqual(syntax("console.log(['chai', 'samosa']);", "[ 'chai', 'samosa' ]"), [])
        self.assertTrue(has(syntax("console.log([1, 2, 3]);", "[1, 2, 3]"), "printed"))

    def test_a_class_instance_prints_with_its_name(self):
        code = "class Chai {\n  constructor() { this.price = 15; }\n}\nconsole.log(new Chai());"
        self.assertEqual(syntax(code, "Chai { price: 15 }"), [])

    def test_runs_as_a_plain_file(self):
        # A beginner's own main.js isn't in strict mode, so this quietly does nothing.
        self.assertEqual(predict("const name = 'riya';\nname[0] = 'R';\nconsole.log(name);", "riya"), [])

    def test_top_level_await(self):
        code = "const wait = (ms) => new Promise((r) => setTimeout(r, ms));\nawait wait(5);\nconsole.log('ready');"
        self.assertEqual(syntax(code, "ready"), [])

    def test_timers_run_later(self):
        self.assertEqual(predict("setTimeout(() => console.log('B'), 0);\nconsole.log('A');", "A\nB"), [])

    def test_each_card_starts_in_an_empty_folder(self):
        code = "const fs = require('fs');\nconsole.log(fs.readdirSync('.'));"
        self.assertEqual(syntax(code, "[ 'main.js' ]"), [])
        self.assertEqual(syntax(code, "[ 'main.js', 'menu.txt' ]", files={"menu.txt": "chai\n"}), [])


@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class Errors(unittest.TestCase):
    def test_error_names(self):
        self.assertEqual(predict("console.log(chaiCount);", "Error", error="ReferenceError"), [])
        self.assertEqual(predict("const total = 5;\ntotal = 6;", "Error", error="TypeError"), [])
        self.assertEqual(predict("console.log('hi';", "Error", error="SyntaxError"), [])

    def test_the_wrong_error_name(self):
        errors = predict("console.log(chaiCount);", "Error", error="TypeError")
        self.assertTrue(has(errors, "crashed with ReferenceError, not TypeError"))

    def test_a_crash_inside_a_promise(self):
        code = "async function brew() {\n  throw new RangeError('hot');\n}\nbrew();"
        self.assertEqual(predict(code, "Error", error="RangeError"), [])

    def test_meant_to_crash_but_runs(self):
        self.assertTrue(has(predict("console.log(1);", "Error", error="TypeError"), "ran fine"))

    def test_an_unexpected_crash(self):
        self.assertTrue(has(syntax("console.log(chai);", ""), "code crashed: ReferenceError"))

    def test_output_before_a_crash_counts(self):
        code = "console.log('one');\nconsole.log(two);"
        self.assertEqual(check(type="syntax", code=code, output="one", error="ReferenceError", body="b"), [])


@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class Steadiness(unittest.TestCase):
    def test_a_random_value_is_refused(self):
        self.assertTrue(has(syntax("console.log(Math.random() < 0.5);", "true"), "different things on different runs"))

    def test_an_always_true_check_is_fine(self):
        self.assertEqual(syntax("const roll = Math.random();\nconsole.log(roll < 1);", "true"), [])

    def test_seed_gives_one_fixed_run(self):
        code = "const roll = Math.floor(Math.random() * 6) + 1;\nconsole.log(roll);"
        status, out, _ = vc.run_once(JS, code, None, None, seed=7)
        self.assertEqual(status, 0)
        self.assertEqual(syntax(code, vc.printed(out), seed=7), [])


@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class OtherCards(unittest.TestCase):
    def test_proof_prints_lowercase_booleans(self):
        card = dict(type="truefalse", answer="True", explanation="e")
        self.assertEqual(check(**card, proof="console.log('5' == 5);"), [])
        self.assertTrue(has(check(**card, proof="console.log('5' === 5);"), "proof printed 'false'"))

    def test_bug_card(self):
        card = dict(type="bug", explanation="e", error="TypeError")
        code = "const name = 'Riya';\nconsole.log(name.length());"
        fix = "const name = 'Riya';\nconsole.log(name.length);"
        self.assertEqual(check(**card, code=code, fix=fix), [])
        self.assertTrue(has(check(**card, code=code, fix=code.replace("Riya", "Meera")), "fixed code doesn't work"))

    def test_order_card_with_two_swappable_functions(self):
        code = (
            "function tea() {\n  return 'tea';\n}\n"
            "function chai() {\n  return 'chai';\n}\n"
            "console.log(tea(), chai());"
        )
        errors = check(type="order", hook="h", code=code, output="tea chai", explanation="e")
        self.assertTrue(has(errors, "the block at line 1 and the block at line 4"))

    def test_python_only_fields_are_refused(self):
        errors = syntax("console.log(1);", "1", stdin="5")
        self.assertTrue(has(errors, "Node has no input()"))
        self.assertTrue(has(errors, "'stdin' isn't for JavaScript cards"))
        for field in ("pytest", "mypy", "memory", "version"):
            errors = syntax("console.log(1);", "1", **{field: "x"})
            self.assertTrue(has(errors, f"'{field}' isn't for JavaScript cards"), errors)

    def test_pick_cards_are_refused(self):
        report = Report()
        vc.check_runner_fields({"type": "pick"}, "t", "javascript", report)
        self.assertTrue(has(report.errors, "pick cards are checked with ruff"))



@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class NodeSays(unittest.TestCase):
    CODE = "function total(cups) {\n  return cup * 15;\n}\nconsole.log(total(2));"
    SAYS = (
        "main.js:2\n"
        "  return cup * 15;\n"
        "  ^\n"
        "\n"
        "ReferenceError: cup is not defined\n"
        "    at total (main.js:2:3)\n"
        "    at Object.<anonymous> (main.js:4:13)"
    )

    def crash(self, traceback: str, code: str | None = None) -> list[str]:
        return predict(code or self.CODE, "Error", error="ReferenceError", traceback=traceback)

    def test_what_node_prints_passes(self):
        self.assertEqual(self.crash(self.SAYS), [])

    def test_node_own_frames_folders_and_version_are_trimmed(self):
        real = vc.card_traceback(JS, {}, self.CODE)
        self.assertEqual(real, self.SAYS)
        self.assertNotIn("node:internal", real)
        self.assertNotIn("Node.js v", real)
        self.assertNotIn("card-", real)

    def test_a_wrong_traceback_shows_the_real_one(self):
        errors = self.crash(self.SAYS.replace("main.js:2:3", "main.js:9:9"))
        self.assertTrue(has(errors, "differs from what Node prints"), errors)
        self.assertTrue(has(errors, "at total (main.js:2:3)"), errors)

    def test_a_crash_inside_a_promise(self):
        code = "async function load() {\n  throw new Error('No chai left');\n}\nload();"
        real = vc.card_traceback(JS, {}, code)
        self.assertIn("Error: No chai left\n    at load (main.js:2:9)", real)
        self.assertEqual(check(type="predict", code=code, options=["Error", "x"], answer="Error",
                               explanation="e", error="Error", traceback=real), [])

    def test_a_module_file_keeps_its_name(self):
        files = {"menu.js": "module.exports = { price: (item) => item.cost };\n"}
        code = "const { price } = require('./menu.js');\nconsole.log(price(null));"
        real = vc.card_traceback(JS, {"files": files}, code)
        self.assertIn("at price (menu.js:1:42)", real)

    def test_an_errors_extra_fields_keep_their_braces(self):
        real = vc.card_traceback(JS, {}, "setTimeout(undefined, 100);")
        self.assertIn("    at Object.<anonymous> (main.js:1:1) {\n  code: 'ERR_INVALID_ARG_TYPE'\n}", real)

    def test_the_error_line_must_be_there(self):
        report = Report()
        card = {"type": "predict", "code": self.CODE, "error": "TypeError", "traceback": self.SAYS}
        vc.check_fields(card, "t", {"basics"}, report)
        self.assertTrue(has(report.errors, "must hold the TypeError line"), report.errors)


def trace_rows(code: str, watch: list[str]):
    def run_trace(c, files, spec):
        return vc.run_once(JS, c, None, files, None, trace=spec)

    return vc.tracecheck.record_js(run_trace, {"code": code, "watch": watch})


@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class Trace(unittest.TestCase):
    RUNS = "const runs = [4, 6, 2];\nlet total = 0;\nfor (let i = 0; i < runs.length; i++) {\n  total += runs[i];\n}"

    def card(self, **extra) -> dict:
        card = {"type": "trace", "code": self.RUNS + "\nconsole.log(total);", "watch": ["i", "total"],
                "rows": [["–", "0"], ["0", "4"], ["1", "10"], ["2", "12"]], "blank": [2, 1],
                "options": ["10", "6", "4", "12"], "answer": "10", "explanation": "e"}
        card.update(extra)
        return card

    def test_a_good_trace_card_passes(self):
        self.assertEqual(check(**self.card()), [])

    def test_a_wrong_row_shows_the_real_table(self):
        errors = check(**self.card(rows=[["–", "0"], ["0", "4"], ["1", "6"], ["2", "12"]], options=["6", "10"], answer="6"))
        self.assertTrue(has(errors, 'differs from what Node records, which is: [["–", "0"], ["0", "4"], ["1", "10"]'), errors)

    def test_a_loop_at_the_very_end(self):
        self.assertEqual(trace_rows(self.RUNS, ["i", "total"])[0], [["–", "0"], ["0", "4"], ["1", "10"], ["2", "12"]])

    def test_for_of_keeps_each_passs_value(self):
        code = "const menu = ['chai', 'vada'];\nlet bill = '';\nfor (const dish of menu) {\n  bill += dish[0];\n}"
        self.assertEqual(trace_rows(code, ["dish", "bill"])[0], [["–", "''"], ["'chai'", "'c'"], ["'vada'", "'cv'"]])

    def test_while_true_with_break(self):
        code = "let n = 0;\nwhile (true) {\n  n += 2;\n  if (n > 5) {\n    break;\n  }\n}"
        self.assertEqual(trace_rows(code, ["n"])[0], [["0"], ["2"], ["4"], ["6"]])

    def test_break_keeps_the_loops_own_variable(self):
        code = ("let found = -1;\nconst cups = [3, 0, 5];\nfor (let i = 0; i < cups.length; i++) {\n"
                "  if (cups[i] === 0) {\n    found = i;\n    break;\n  }\n}\nconsole.log(found);")
        self.assertEqual(trace_rows(code, ["i", "found"])[0], [["–", "-1"], ["0", "-1"], ["1", "1"]])

    def test_a_loop_inside_a_function_with_a_return(self):
        code = ("function total(prices) {\n  let sum = 0;\n  for (const p of prices) {\n    if (p > 20) {\n"
                "      return sum;\n    }\n    sum += p;\n  }\n  return sum;\n}\nconsole.log(total([5, 10, 30, 2]));")
        self.assertEqual(trace_rows(code, ["p", "sum"])[0], [["–", "0"], ["5", "5"], ["10", "15"], ["30", "15"]])

    def test_calls_inside_the_loop_are_stepped_over(self):
        code = ("const add = (a, b) => a + b;\nlet t = 0;\nfor (let i = 1; i <= 3; i++) {\n  t = add(t, i);\n}\n"
                "console.log(t);")
        self.assertEqual(trace_rows(code, ["t"])[0], [["0"], ["1"], ["3"], ["6"]])

    def test_a_name_made_inside_the_loop_is_refused(self):
        code = "let total = 0;\nfor (const n of [1, 2]) {\n  const double = n * 2;\n  total += double;\n}"
        rows, why = trace_rows(code, ["double", "total"])
        self.assertIsNone(rows)
        self.assertIn("'double' is made inside the loop", why)

    def test_do_while_and_no_loop_are_refused(self):
        self.assertIn("not do…while", trace_rows("let i = 2;\ndo {\n  i--;\n} while (i > 0);", ["i"])[1])
        self.assertIn("needs a for or while loop", trace_rows("const i = 2;\nconsole.log(i);", ["i"])[1])

    def test_a_loop_that_never_runs(self):
        code = "function never() {\n  for (const x of [1]) {\n    console.log(x);\n  }\n}\nconsole.log('done');"
        self.assertIn("never ran", trace_rows(code, ["x"])[1])

    def test_braces_in_strings_dont_count(self):
        self.assertEqual(vc.tracecheck.js_loop("for (const c of 'a}{') {\n  console.log('}');\n}"), (1, 3, 0))

    def test_random_is_refused(self):
        errors = check(**self.card(code="let n = 0;\nwhile (n < 3) {\n  n += Math.random() < 2 ? 1 : 0;\n}"))
        self.assertTrue(has(errors, "no Math.random, timers or Date"), errors)


PAGE_END = '<script src="main.js"></script>'


def browser(code: str, html: str, **extra) -> list[str]:
    files = {"index.html": html + "\n" + PAGE_END + "\n", **extra.pop("more_files", {})}
    return check(type="syntax", code=code, body="b", files=files, **extra)


@unittest.skipIf(vc.node_path() is None, "Node isn't installed")
class Browser(unittest.TestCase):
    COUNTER = (
        "let cups = 0;\nconst count = document.querySelector('#count');\n"
        "document.querySelector('#add').addEventListener('click', () => {\n  cups += 1;\n  count.textContent = cups;\n});"
    )
    COUNTER_PAGE = '<button id="add">Add</button>\n<p id="count">0</p>'

    def test_the_code_reads_the_page(self):
        code = "const title = document.querySelector('#title');\nconsole.log(title.textContent);"
        self.assertEqual(browser(code, '<h1 id="title">Chai menu</h1>', output="Chai menu"), [])

    def test_clicks_and_the_page_afterwards(self):
        page = '<button id="add">Add</button>\n<p id="count">2</p>'
        clicks = [{"click": "#add"}, {"click": "#add"}]
        self.assertEqual(browser(self.COUNTER, self.COUNTER_PAGE, actions=clicks, page=page), [])

    def test_a_wrong_page_shows_the_real_one(self):
        errors = browser(self.COUNTER, self.COUNTER_PAGE, actions=[{"click": "#add"}], page="<p>nope</p>")
        self.assertTrue(has(errors, 'which is:\n<button id="add">Add</button>\n<p id="count">1</p>'), errors)

    def test_typing_fires_input(self):
        code = ("const name = document.querySelector('#name');\nname.addEventListener('input', () => {\n"
                "  console.log(`Hi ${name.value}`);\n});")
        html = '<input id="name">'
        output = "Hi R\nHi Ri\nHi Riy\nHi Riya"  # one input event a letter, as a browser fires them
        self.assertEqual(browser(code, html, actions=[{"type": "Riya", "into": "#name"}], output=output), [])

    def test_a_list_built_by_the_code_is_laid_out_like_devtools(self):
        code = ("const menu = document.querySelector('#menu');\nfor (const dish of ['chai', 'vada']) {\n"
                "  const item = document.createElement('li');\n  item.textContent = dish;\n  menu.append(item);\n}")
        page = '<h1>Menu</h1>\n<ul id="menu">\n  <li>chai</li>\n  <li>vada</li>\n</ul>'
        self.assertEqual(browser(code, '<h1>Menu</h1>\n<ul id="menu"></ul>', page=page), [])

    def test_fetch_reads_the_cards_own_files(self):
        code = ("async function load() {\n  const res = await fetch('menu.json');\n  const menu = await res.json();\n"
                "  console.log(menu.chai);\n  const gone = await fetch('old.json');\n  console.log(gone.ok, gone.status);\n}\nload();")
        menu = {"menu.json": '{"chai": 15}\n'}
        self.assertEqual(browser(code, "<h1>Menu</h1>", output="15\nfalse 404", more_files=menu), [])

    def test_await_waits_inside_a_function_on_a_page(self):
        errors = browser("const res = await fetch('menu.json');", "<h1>Menu</h1>", output="")
        self.assertTrue(has(errors, "can't use await outside a function"), errors)

    def test_fetch_is_still_waiting_on_the_next_line(self):
        code = "const job = fetch('menu.json');\nconsole.log(job);"
        self.assertEqual(browser(code, "<h1>Menu</h1>", output="Promise { <pending> }"), [])

    def test_fetch_never_leaves_the_card(self):
        code = "fetch('https://example.com/menu.json');"
        self.assertEqual(browser(code, "<h1>Menu</h1>", error="TypeError"), [])

    def test_an_error_in_a_click_handler_is_a_crash(self):
        code = "document.querySelector('#add').addEventListener('click', () => {\n  null.cups;\n});"
        errors = browser(code, '<button id="add">Add</button>', actions=[{"click": "#add"}], error="TypeError")
        self.assertEqual(errors, [])

    def test_a_click_crash_reads_like_the_browser_console(self):
        code = "const add = document.querySelector('#add');\nadd.addEventListener('click', () => {\n  console.log(cups);\n});"
        card = {"files": {"index.html": '<button id="add">Add</button>\n' + PAGE_END + "\n"}, "actions": [{"click": "#add"}]}
        self.assertEqual(
            vc.card_traceback(JS, card, code),
            "Uncaught ReferenceError: cups is not defined\n    at HTMLButtonElement.<anonymous> (main.js:3:15)",
        )

    def test_an_order_swap_that_changes_the_page_is_another_program(self):
        # Swapping the two lines that write the page prints the same ("done") but leaves "Paid" in place of "Paid!".
        code = "console.log('done');\nconst bill = document.querySelector('#bill');\nbill.textContent = 'Paid';\nbill.textContent += '!';"
        html = '<p id="bill">Due</p>\n' + PAGE_END + "\n"
        errors = check(type="order", hook="h", code=code, output="done", explanation="e", files={"index.html": html})
        self.assertTrue(has(errors, "lines 1 and 2 can swap"), errors)
        self.assertFalse(has(errors, "lines 3 and 4 can swap"), errors)

    def test_a_card_can_show_what_the_console_says(self):
        code = "const bill =\n  document.querySelector('#bill');\nbill.textContent = 'Paid';"
        traceback = "Uncaught TypeError: Cannot set properties of null (setting 'textContent')\n    at main.js:3:18"
        errors = browser(code, "<h1>Menu</h1>", error="TypeError", traceback=traceback)
        self.assertEqual(errors, [])

    def test_local_storage_is_the_pages(self):
        code = "localStorage.setItem('cups', 3);\nconsole.log(localStorage.getItem('cups'));"
        self.assertEqual(browser(code, "<h1>Menu</h1>", output="3"), [])

    def test_events_are_the_pages(self):
        code = ("const add = document.querySelector('#add');\nadd.addEventListener('ping', () => console.log('pong'));\n"
                "add.dispatchEvent(new Event('ping'));")
        self.assertEqual(browser(code, '<button id="add">Add</button>', output="pong"), [])

    def test_a_sent_form_means_a_new_page(self):
        html = '<form>\n  <button>Send</button>\n</form>'
        code = "const form = document.querySelector('form');\nform.addEventListener('submit', () => console.log('sent'));"
        for expect in ({"output": "sent"}, {"error": "Error"}):
            errors = browser(code, html, actions=[{"click": "button"}], **expect)
            self.assertTrue(has(errors, "call event.preventDefault()"), errors)
        prevented = code.replace("() => console.log('sent')", "(event) => event.preventDefault()")
        self.assertEqual(browser(prevented, html, actions=[{"click": "button"}]), [])

    def test_clicking_something_that_isnt_there(self):
        errors = browser("console.log(1);", "<h1>Menu</h1>", actions=[{"click": "#add"}], output="1")
        self.assertTrue(has(errors, "nothing on the page matches #add"), errors)

    def test_the_page_must_load_main_js(self):
        report = Report()
        vc.check_runner_fields({"files": {"index.html": "<h1>Menu</h1>\n"}}, "t", "javascript", report)
        self.assertTrue(has(report.errors, "its last line is <script"), report.errors)

    def test_actions_need_a_page_and_a_javascript_pack(self):
        report = Report()
        vc.check_runner_fields({"actions": [{"click": "#add"}]}, "t", "javascript", report)
        self.assertTrue(has(report.errors, "'actions' needs a page"), report.errors)
        report = Report()
        vc.check_runner_fields({"page": "<p>1</p>"}, "t", "python", report)
        self.assertTrue(has(report.errors, "'page' is for browser cards"), report.errors)

    def test_actions_are_simple(self):
        report = Report()
        card = {"files": {"index.html": "<h1>Menu</h1>\n" + PAGE_END}, "actions": [{"click": "div > p"}]}
        vc.check_runner_fields(card, "t", "javascript", report)
        self.assertTrue(has(report.errors, "with a simple selector"), report.errors)


class Blocks(unittest.TestCase):
    def test_a_closing_brace_belongs_to_its_block(self):
        lines = ["if (a) {", "  b();", "}", "if (c) {", "  d();", "}"]
        swaps = [order for _, _, order in vc.order_swaps(lines)]
        self.assertIn(lines[3:] + lines[:3], swaps)


if __name__ == "__main__":
    unittest.main()
