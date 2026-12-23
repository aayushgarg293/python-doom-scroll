"""Tests for proofs on any card, concept cards' sources, and offline code (scripts/verify_cards.py).

Run: python3 -m unittest discover -s scripts -p 'test_*.py'

The cards here are shaped like the Networking pack's: maths proved with Python's
standard library, a real HTTP exchange with the pack's local test server
(content/packs/networking/proofs/netlab.py), and concept cards that name a source.
"""

from __future__ import annotations

import unittest

import sqlcheck
import verify_cards as vc

PYTHON = vc.RUNNERS["python"]
HELPERS = vc.ROOT / "content" / "packs" / "networking" / "proofs"


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, where: str, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(msg)


def card(**fields) -> dict:
    return {"id": "net-t", "topic": "t", "level": 1, "hook": "A hook", **fields}


def check(c: dict, helpers=HELPERS) -> list[str]:
    """Every check a Python pack's card goes through that this file is about."""
    report = Report()
    vc.check_fields(c, "t", {"t"}, report)
    vc.check_code(c, "t", PYTHON, report, show=False)
    vc.check_proof(c, "t", PYTHON, report, helpers)
    vc.check_source(c, "t", report)
    return report.errors


def has(errors: list[str], words: str) -> bool:
    return any(words in e for e in errors)


QUIZ = {"type": "quiz", "options": ["254", "256", "24"], "explanation": "2 to the power of 8."}


class ProofOnAnyCard(unittest.TestCase):
    def test_a_quiz_proof_prints_its_answer(self):
        proof = 'from ipaddress import ip_network\nprint(ip_network("10.0.0.0/24").num_addresses)'
        self.assertEqual(check(card(**QUIZ, answer="256", proof=proof)), [])
        errors = check(card(**QUIZ, answer="254", proof=proof))
        self.assertTrue(has(errors, "proof printed '256', but the card's answer is '254'"), errors)

    def test_a_card_without_an_answer_proves_its_claim_by_printing_true(self):
        fact = card(type="fact", body="IPv6 has 2 to the power of 128 addresses.")
        self.assertEqual(check({**fact, "proof": 'from ipaddress import ip_network\nprint(ip_network("::/0").num_addresses == 2**128)'}), [])
        errors = check({**fact, "proof": 'from ipaddress import ip_network\nprint(ip_network("::/0").num_addresses == 2**64)'})
        self.assertTrue(has(errors, "a card without an answer proves it by printing True"), errors)

    def test_a_true_false_proof_still_prints_true_or_false(self):
        tf = card(type="truefalse", answer="True", explanation="Yes.", proof='print(int("11111111", 2) == 255)')
        self.assertEqual(check(tf), [])

    def test_a_proof_that_crashes_fails(self):
        errors = check(card(**QUIZ, answer="256", proof="print(1 / 0)"))
        self.assertTrue(has(errors, "proof crashed: ZeroDivisionError"), errors)

    def test_an_empty_proof_is_refused(self):
        self.assertTrue(has(check(card(**QUIZ, answer="256", proof=" ")), "'proof' is empty"))

    def test_a_cover_card_has_no_proof(self):
        errors = check(card(type="cover", image="x", proof="print(True)"))
        self.assertTrue(has(errors, "a cover card claims nothing"), errors)


class HttpExchanges(unittest.TestCase):
    REQUEST = "GET /missing HTTP/1.1\nHost: chai.example\n\n"
    RESPONSE = "HTTP/1.1 404 Not Found\nConnection: close\nContent-Type: text/plain\nContent-Length: 14\n\n404 Not Found\n"

    def quiz(self, response: str) -> dict:
        return card(
            type="quiz",
            options=["200", "301", "404"],
            answer="404",
            explanation="The shop has no page at /missing.",
            files={"request.txt": self.REQUEST, "response.txt": response},
            proof='from netlab import replay\nprint(replay(hide=["Server"]).split()[1])',
        )

    def test_a_real_404_from_the_local_server_passes(self):
        self.assertEqual(check(self.quiz(self.RESPONSE)), [])

    def test_a_reply_the_server_never_sends_fails(self):
        errors = check(self.quiz(self.RESPONSE.replace("Not Found", "Gone")))
        self.assertTrue(has(errors, "isn't what the server sends"), errors)

    def test_the_json_api_gives_a_price_and_its_proof_reads_it(self):
        price = card(
            type="quiz",
            options=["15", "20"],
            answer="15",
            explanation="The API says chai costs 15.",
            files={
                "request.txt": "GET /api/price?item=chai HTTP/1.1\nHost: chai.example\n\n",
                "response.txt": 'HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 30\n\n{"item": "chai", "price": 15}\n',
            },
            proof='import json\nfrom netlab import replay\nbody = replay(hide=["Server"]).split("\\n\\n", 1)[1]\nprint(json.loads(body)["price"])',
        )
        self.assertEqual(check(price), [])
        errors = check({**price, "answer": "20"})
        self.assertTrue(has(errors, "but the card's answer is '20'"), errors)

    def test_a_cached_page_answers_304_when_the_copy_is_current(self):
        fresh = card(
            type="quiz",
            options=["200", "304"],
            answer="304",
            explanation="The browser's copy is still current, so no body comes back.",
            files={
                "request.txt": 'GET /specials HTTP/1.1\nHost: chai.example\nIf-None-Match: "v7"\n\n',
                "response.txt": 'HTTP/1.1 304 Not Modified\nETag: "v7"\nCache-Control: max-age=60\n\n',
            },
            proof='from netlab import replay\nprint(replay(hide=["Server"]).split()[1])',
        )
        self.assertEqual(check(fresh), [])
        old_copy = {**fresh, "files": {**fresh["files"], "request.txt": fresh["files"]["request.txt"].replace("v7", "v6")}}
        errors = check(old_copy)
        self.assertTrue(has(errors, "isn't what the server sends"), errors)

    def test_proofs_only_find_the_helpers_when_the_pack_names_them(self):
        errors = check(self.quiz(self.RESPONSE), helpers=None)
        self.assertTrue(has(errors, "ModuleNotFoundError"), errors)

    def test_card_code_can_watch_a_real_connection_refused(self):
        code = (
            "import socket\n"
            'door = socket.create_server(("127.0.0.1", 0))\n'
            "port = door.getsockname()[1]\n"
            "door.close()\n"
            'socket.create_connection(("127.0.0.1", port))'
        )
        c = card(type="predict", code=code, options=["Error", "None"], answer="Error", error="ConnectionRefusedError",
                 explanation="Nobody listens on that port any more.")
        self.assertEqual(check(c), [])


class Offline(unittest.TestCase):
    def test_code_may_not_reach_the_internet(self):
        code = 'import socket\nsocket.create_connection(("203.0.113.7", 80), timeout=1)\nprint("ok")'
        errors = check(card(type="syntax", code=code, body="b", output="ok"))
        self.assertTrue(has(errors, vc.OFFLINE_MESSAGE), errors)

    def test_code_may_not_look_up_a_real_name(self):
        code = 'import socket\nprint(socket.gethostbyname("example.com"))'
        errors = check(card(type="syntax", code=code, body="b", output="93.184.215.14"))
        self.assertTrue(has(errors, vc.OFFLINE_MESSAGE), errors)

    def test_localhost_is_fine(self):
        code = 'import socket\nprint(socket.gethostbyname("localhost"))'
        self.assertEqual(check(card(type="syntax", code=code, body="b", output="127.0.0.1")), [])


class Sources(unittest.TestCase):
    def test_a_concept_card_names_its_source(self):
        concept = card(type="quiz", options=["TCP", "UDP"], answer="TCP", explanation="TCP resends lost data.")
        self.assertTrue(has(check(concept), "name the 'source'"))
        self.assertEqual(check({**concept, "source": "RFC 9293, section 3.10.7"}), [])

    def test_code_or_a_proof_is_check_enough(self):
        self.assertEqual(check(card(**QUIZ, answer="256", proof="print(2 ** 8)")), [])

    def test_an_empty_source_is_refused(self):
        errors = check(card(type="fact", body="b", source=""))
        self.assertTrue(has(errors, "'source' is empty"), errors)


@unittest.skipIf(sqlcheck.duckdb is None, "DuckDB isn't installed")
class SqlProofs(unittest.TestCase):
    """SQL packs' proofs follow the same rule: the card's answer, or 1 (true) on a card without one."""

    @classmethod
    def setUpClass(cls):
        import json

        pack = vc.ROOT / "content" / "packs" / "sql"
        manifest = json.loads((pack / "pack.json").read_text(encoding="utf-8"))
        report = Report()
        cls.dataset = sqlcheck.load_dataset(pack, manifest["dataset"], report, "pack.json")
        assert cls.dataset is not None and not report.errors, report.errors

    def errors(self, **fields) -> list[str]:
        report = Report()
        sqlcheck.check_card(card(topic="select", **fields), "t", self.dataset, report, show=False)
        return report.errors

    def test_a_quiz_proof_returns_its_answer(self):
        quiz = {"type": "quiz", "options": ["5", "6"], "explanation": "Six rows.", "proof": "SELECT COUNT(*) FROM students;"}
        self.assertEqual(self.errors(**quiz, answer="6"), [])
        self.assertTrue(has(self.errors(**quiz, answer="5"), "but the card's answer is '5'"))

    def test_a_fact_proof_returns_true(self):
        fact = {"type": "fact", "body": "b"}
        self.assertEqual(self.errors(**fact, proof="SELECT COUNT(*) = 6 FROM students;"), [])
        self.assertTrue(has(self.errors(**fact, proof="SELECT COUNT(*) = 5 FROM students;"), "returning 1"))


if __name__ == "__main__":
    unittest.main()
