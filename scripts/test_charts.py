"""Tests for the `chart` field: reading back what Matplotlib (and pandas) really drew."""

import unittest

import chartcheck
import verify_cards as vc

PLT = "import matplotlib.pyplot as plt\n"


def drawn(code, **card):
    return chartcheck.read(vc.run_once, vc.RUNNERS["python"], {"code": code, **card}, code)


def run_errors(card):
    report = vc.Report()
    chartcheck.check_run(card, "here", vc.RUNNERS["python"], vc.run_once, report, False)
    return report.errors


def field_errors(card):
    report = vc.Report()
    chartcheck.check_fields(card, "here", report)
    return report.errors


class ReadBack(unittest.TestCase):
    def test_bar_chart_with_names(self):
        code = PLT + 'plt.bar(["Mon", "Tue"], [20, 35])\nplt.title("Cups")\nplt.xlabel("day")\nplt.show()'
        self.assertEqual(drawn(code), [{"title": "Cups", "x": "day", "marks": [{"kind": "bar", "x": ["Mon", "Tue"], "y": [20, 35]}]}])

    def test_legend_labels_only_when_shown(self):
        code = PLT + 'plt.plot([1, 2], [5, 6], label="chai")\nplt.plot([1, 2], [2, 3], label="vada")'
        self.assertNotIn("label", drawn(code)[0]["marks"][0])
        marks = drawn(code + "\nplt.legend()")[0]["marks"]
        self.assertEqual([m["label"] for m in marks], ["chai", "vada"])

    def test_histogram_keeps_its_edges(self):
        chart = drawn(PLT + "plt.hist([12, 45, 82, 64, 7, 55, 30], bins=3)")[0]
        self.assertEqual(chart["marks"], [{"kind": "hist", "x": [7, 32, 57, 82], "y": [3, 2, 2]}])

    def test_ylim_only_when_set(self):
        self.assertNotIn("ylim", drawn(PLT + 'plt.bar(["a", "b"], [100, 103])')[0])
        self.assertEqual(drawn(PLT + 'plt.bar(["a", "b"], [100, 103])\nplt.ylim(95, 105)')[0]["ylim"], [95, 105])

    def test_pandas_charts_get_their_text_labels(self):
        df = 'import pandas as pd\ndf = pd.DataFrame({"day": ["Mon", "Tue", "Wed"], "cups": [20, 35, 15]})\n'
        line = drawn(df + 'df.plot(x="day", y="cups")')[0]["marks"][0]
        self.assertEqual(line["x"], ["Mon", "Tue", "Wed"])
        bars = drawn(df + 'df.groupby("day")["cups"].sum().plot(kind="bar")')[0]["marks"][0]
        self.assertEqual((bars["kind"], bars["x"]), ("bar", ["Mon", "Tue", "Wed"]))
        self.assertEqual(drawn(df + 'df["cups"].plot(kind="hist", bins=2)')[0]["marks"][0]["kind"], "hist")
        two = 'import pandas as pd\ndf = pd.DataFrame({"day": ["Mon", "Tue"], "chai": [20, 35], "vada": [5, 8]})\n'
        grouped = drawn(two + 'df.plot(x="day", y=["chai", "vada"], kind="bar")')[0]["marks"]
        self.assertEqual([(m["x"], m["label"]) for m in grouped], [(["Mon", "Tue"], "chai"), (["Mon", "Tue"], "vada")])


    def test_show_ends_a_chart_as_on_screen(self):
        code = PLT + "plt.plot([1, 2], [3, 4])\nplt.show()\nplt.plot([1, 2], [5, 6])\nplt.show()"
        self.assertEqual([c["marks"][0]["y"] for c in drawn(code)], [[3, 4], [5, 6]])


class Checks(unittest.TestCase):
    def test_exact_match_passes(self):
        code = PLT + "plt.scatter([160, 175], [30, 82])"
        card = {"type": "syntax", "code": code, "chart": drawn(code)[0]}
        self.assertEqual(run_errors(card), [])

    def test_placeholder_prints_the_real_chart(self):
        errors = run_errors({"type": "syntax", "code": PLT + "plt.plot([1, 2], [3, 4])", "chart": {}})
        self.assertIn('"kind": "line"', errors[0])

    def test_one_chart_only(self):
        code = PLT + "plt.plot([1, 2])\nplt.figure()\nplt.plot([3, 4])"
        self.assertIn("2 charts", run_errors({"type": "syntax", "code": code, "chart": {}})[0])

    def test_bug_fix_must_draw_another_chart(self):
        code = PLT + "plt.plot([1, 2], [3, 4])\nplt.title('A')"
        card = {"type": "bug", "code": code, "fix": code, "chart": drawn(code)[0]}
        self.assertTrue(any("same chart" in e for e in run_errors(card)))

    def test_limits_and_kinds(self):
        many = {"kind": "line", "x": list(range(13)), "y": list(range(13))}
        self.assertTrue(any("13 points" in e for e in field_errors({"type": "syntax", "code": PLT, "chart": {"marks": [many]}})))
        pie = {"type": "syntax", "code": PLT, "chart": {"marks": [{"kind": "Wedge"}]}}
        self.assertTrue(any("can't draw" in e for e in field_errors(pie)))
        long_label = {"marks": [{"kind": "bar", "x": ["Wednesday"], "y": [1]}]}
        self.assertTrue(any("Wednesday" in e for e in field_errors({"type": "syntax", "code": PLT, "chart": long_label})))
        upright = {"marks": [{"kind": "line", "x": [20, 35], "y": ["Mon", "Tue"]}]}
        self.assertTrue(any("text for heights" in e for e in field_errors({"type": "syntax", "code": PLT, "chart": upright})))
        self.assertTrue(any("is for" in e for e in field_errors({"type": "order", "code": PLT, "chart": {}})))


if __name__ == "__main__":
    unittest.main()
