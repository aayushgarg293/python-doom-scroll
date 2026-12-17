"""Tests for verify_cards.py's pack-wide rules added with the OS pack: proof on any card type
(proofRunner, proofPath), sources on concept cards, simulated topics, pictures, shellProfile."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import verify_cards as vc


def check(cards: list, **manifest) -> list[str]:
    """Build a one-file pack in a temporary repo, check it, return the errors."""
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        pack_dir = root / "content" / "packs" / "t"
        (pack_dir / "cards").mkdir(parents=True)
        (pack_dir / "sim").mkdir()
        (pack_dir / "sim" / "helper.py").write_text("def answer():\n    return 42\n", encoding="utf-8")
        pack = {
            "id": "t",
            "name": "Test",
            "topics": [{"id": "a", "title": "A", "colors": ["mint"]}, {"id": "s", "title": "S", "colors": ["mint"], "simulated": True}],
            "cardFiles": ["cards/a.json"],
            **manifest,
        }
        (pack_dir / "pack.json").write_text(json.dumps(pack), encoding="utf-8")
        (pack_dir / "cards" / "a.json").write_text(json.dumps(cards), encoding="utf-8")
        (pack_dir / "index.ts").write_text("import a from './cards/a.json';\n", encoding="utf-8")
        report = vc.Report()
        old_root = vc.ROOT
        vc.ROOT = root
        try:
            vc.check_pack(pack_dir, {}, report, False)
        finally:
            vc.ROOT = old_root
        return report.errors


def quiz(**extra) -> dict:
    card = {"id": "t-1", "type": "quiz", "topic": "a", "level": 1, "hook": "How many?",
            "options": ["41", "42"], "answer": "42", "explanation": "Because."}
    card.update(extra)
    return card


OS_LIKE = {"runner": "python", "proofRunner": "python", "proofPath": "sim",
           "sources": [{"id": "OSTEP", "title": "Three Easy Pieces", "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/"}]}


class Proofs(unittest.TestCase):
    def test_quiz_proof_with_helpers(self):
        self.assertEqual(check([quiz(proof="from helper import answer\nprint(answer())")], **OS_LIKE), [])

    def test_wrong_proof(self):
        errors = check([quiz(proof="print(41)")], **OS_LIKE)
        self.assertTrue(any("proof printed '41', but the card's answer is '42'" in e for e in errors), errors)

    def test_proof_needs_something_to_print(self):
        card = {"id": "t-1", "type": "fact", "topic": "a", "level": 1, "hook": "Hi", "body": "Hi.", "proof": "print(1)"}
        errors = check([card], runner="python")
        self.assertTrue(any("neither" in e for e in errors), errors)

    def test_python_packs_allow_proofs_on_any_type(self):
        self.assertEqual(check([quiz(proof="print(6 * 7)")], runner="python"), [])

    def test_sql_style_packs_keep_true_false_only(self):
        errors = check([quiz(proof="print(42)")])
        self.assertTrue(any("only for true/false" in e for e in errors), errors)


class Sources(unittest.TestCase):
    def test_concept_card_needs_a_source(self):
        errors = check([quiz()], **OS_LIKE)
        self.assertTrue(any("needs a 'source'" in e for e in errors), errors)

    def test_named_source_passes(self):
        self.assertEqual(check([quiz(source="OSTEP ch. 4, The Process")], **OS_LIKE), [])

    def test_unknown_source(self):
        errors = check([quiz(source="Wikipedia")], **OS_LIKE)
        self.assertTrue(any("must start with one of" in e for e in errors), errors)

    def test_source_needs_sources(self):
        errors = check([quiz(source="OSTEP ch. 4")], runner="python")
        self.assertTrue(any("packs that list 'sources'" in e for e in errors), errors)


class Simulated(unittest.TestCase):
    def test_numbers_by_hand_are_refused(self):
        errors = check([quiz(topic="s", source="OSTEP ch. 7")], **OS_LIKE)
        self.assertTrue(any("never by hand" in e for e in errors), errors)

    def test_numbers_from_a_proof_pass(self):
        self.assertEqual(check([quiz(topic="s", proof="from helper import answer\nprint(answer())")], **OS_LIKE), [])


class Pictures(unittest.TestCase):
    def test_small_picture(self):
        self.assertEqual(check([quiz(picture="job  needs\nA    3\nB    1", proof="print(42)")], **OS_LIKE), [])

    def test_too_wide_or_tall(self):
        errors = check([quiz(picture="x" * 40 + "\n" + "\n".join("a" * 8), proof="print(42)")], **OS_LIKE)
        self.assertTrue(any("characters" in e for e in errors), errors)
        self.assertTrue(any("lines" in e for e in errors), errors)


class Manifest(unittest.TestCase):
    def test_shell_profile_needs_a_shell_pack(self):
        errors = check([], runner="python", shellProfile="os")
        self.assertTrue(any("shellProfile" in e for e in errors), errors)

    def test_proof_path_must_be_inside(self):
        errors = check([], runner="python", proofRunner="python", proofPath="../..")
        self.assertTrue(any("proofPath" in e for e in errors), errors)


if __name__ == "__main__":
    unittest.main()
