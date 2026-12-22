"""Tests for how the card checker handles library cards (NumPy, pandas, Matplotlib)."""

import unittest

import verify_cards as vc


def card(**fields):
    base = {"id": "py-t-001", "type": "syntax", "topic": "t", "level": 2, "hook": "A hook.", "body": "A body."}
    base.update(fields)
    return base


def field_errors(c):
    report = vc.Report()
    vc.check_fields(c, "here", {"t"}, report)
    return report.errors


class Libraries(unittest.TestCase):
    def test_finds_imports_in_code_and_modules(self):
        c = card(code="import numpy as np\nprint(1)", files={"tools.py": "from pandas import DataFrame\n"})
        self.assertEqual(vc.card_libraries(c), {"numpy", "pandas"})

    def test_ignores_a_name_that_only_looks_like_one(self):
        self.assertEqual(vc.card_libraries(card(code="numpy_count = 3\nprint(numpy_count)")), set())

    def test_pins_come_from_requirements(self):
        self.assertEqual(set(vc.pinned_versions()), {"numpy", "pandas", "matplotlib"})

    def test_a_different_pin_blocks_the_library(self):
        installed = vc.installed_version("numpy")
        self.assertIsNone(vc.library_problem("numpy", {"numpy": installed}))
        self.assertIn("pins 0.1", vc.library_problem("numpy", {"numpy": "0.1"}))
        self.assertIn("doesn't pin", vc.library_problem("numpy", {}))

    def test_library_stamp_must_match_the_installed_version(self):
        major_minor = ".".join(vc.installed_version("pandas").split(".")[:2])
        code = "import pandas as pd\nprint(pd.Series(['chai']).dtype)"
        self.assertEqual(field_errors(card(code=code, output="str", version=f"pandas {major_minor}")), [])
        self.assertTrue(any("recheck" in e for e in field_errors(card(code=code, output="str", version="pandas 0.9"))))

    def test_library_stamp_needs_the_import(self):
        errors = field_errors(card(code="print(1)", output="1", version="NumPy 2.5"))
        self.assertTrue(any("doesn't import numpy" in e for e in errors))

    def test_wide_library_output_warns(self):
        report = vc.Report()
        code = "import numpy as np\nprint(np.arange(20))"
        vc.check_code(card(code=code, output="[ 0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19]"), "here", vc.RUNNERS["python"], report, False)
        self.assertEqual(report.errors, [])
        self.assertTrue(any("too wide" in w for w in report.warnings))


if __name__ == "__main__":
    unittest.main()
