"""Hidden helpers for the Networking pack's proofs (pack.json's "proofHelpers").

The card checker (scripts/verify_cards.py) lets a card's hidden `proof` import
this module; the card's own `code` can't, so what a learner sees always runs on
its own. Nothing here ships in the app, and nothing here needs the internet:
every server lives on 127.0.0.1 for the length of one proof.

The chai shop is a real web server (Python's http.server) with a tiny site,
a tiny JSON API and one page browsers may cache (/specials). A
card shows a request and the reply in two pretend files, `request.txt` and
`response.txt`; its proof calls `replay()`, which sends the request to the
shop over a real TCP connection and checks the reply is exactly the card's.
Lines that change from run to run (the Date header) are left out of the reply,
and a card may hide more headers to fit, as long as it says so.
"""

from __future__ import annotations

import json
import socket
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

TEXT = "text/plain"
JSON = "application/json"

# The chai shop's pages: path -> (content type, body).
SITE = {
    "/": (TEXT, "Welcome to the chai shop!\n"),
    "/menu": (TEXT, "chai 15\nsamosa 20\n"),
}
# Old addresses that moved: path -> where it lives now.
MOVED = {"/old-menu": "/menu"}
# The shop's API: the same menu as data, for apps. /api/menu gives all of it,
# /api/price?item=chai one price (or a 404 with an error, as JSON).
PRICES = {"chai": 15, "samosa": 20}
# Pages a browser may keep a copy of: path -> (body, version tag, seconds the copy stays fresh).
# The reply carries Cache-Control and an ETag; a request that sends the same tag back in
# If-None-Match gets 304 Not Modified and no body ("your copy is still good").
CACHED = {"/specials": ("Today: masala chai 18\n", '"v7"', 60)}

# Always left out of a reply: it holds the time, so it changes on every run.
ALWAYS_HIDDEN = ("Date",)


class ChaiShop(BaseHTTPRequestHandler):
    """The shop's server. It speaks HTTP/1.1 and names itself, but never the Python version (that would
    change the reply between Python releases)."""

    protocol_version = "HTTP/1.1"
    server_version = "ChaiShop/1.0"
    error_message_format = "%(code)d %(message)s\n"
    error_content_type = TEXT

    def version_string(self) -> str:
        return self.server_version

    def do_GET(self) -> None:
        self.serve(with_body=True)

    def do_HEAD(self) -> None:
        self.serve(with_body=False)

    def serve(self, with_body: bool) -> None:
        if self.path in MOVED:
            self.send_response(301)
            self.send_header("Location", MOVED[self.path])
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if self.path in CACHED:
            self.serve_cached(with_body)
            return
        status, kind, text = 200, TEXT, ""
        if self.path in SITE:
            kind, text = SITE[self.path]
        elif urlsplit(self.path).path.startswith("/api/"):
            status, data = self.api()
            kind, text = JSON, json.dumps(data) + "\n"
        else:
            self.send_error(404)
            return
        body = text.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if with_body:
            self.wfile.write(body)

    def serve_cached(self, with_body: bool) -> None:
        text, tag, fresh = CACHED[self.path]
        if self.headers.get("If-None-Match") == tag:
            self.send_response(304)
            self.send_header("ETag", tag)
            self.send_header("Cache-Control", f"max-age={fresh}")
            self.end_headers()
            return
        body = text.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", TEXT)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("ETag", tag)
        self.send_header("Cache-Control", f"max-age={fresh}")
        self.end_headers()
        if with_body:
            self.wfile.write(body)

    def api(self) -> tuple[int, object]:
        parts = urlsplit(self.path)
        if parts.path == "/api/menu":
            return 200, PRICES
        item = parse_qs(parts.query).get("item", [""])[0]
        if parts.path == "/api/price" and item in PRICES:
            return 200, {"item": item, "price": PRICES[item]}
        return 404, {"error": "no such item"}

    def log_message(self, format: str, *args: object) -> None:
        pass  # a proof prints only its answer


@contextmanager
def chai_shop() -> Iterator[tuple[str, int]]:
    """Run the shop on 127.0.0.1 on a free port the system picks; yields (host, port)."""
    server = ThreadingHTTPServer(("127.0.0.1", 0), ChaiShop)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        host, port = server.server_address[:2]
        yield str(host), int(port)
    finally:
        server.shutdown()
        server.server_close()


def exchange(request: str, hide: tuple[str, ...] | list[str] = ()) -> str:
    """Send `request` (lines end in \\n here; on the wire they end in \\r\\n, as HTTP wants) to the chai
    shop, read the whole reply, and return it as text with \\n line ends. Headers named in `hide`, and
    always the Date header, are left out."""
    wire = request.replace("\r\n", "\n").replace("\n", "\r\n").encode("utf-8")
    with chai_shop() as address, socket.create_connection(address, timeout=5) as conn:
        conn.sendall(wire)
        conn.shutdown(socket.SHUT_WR)  # nothing more to ask, so the shop closes once it has answered
        chunks = []
        while chunk := conn.recv(4096):
            chunks.append(chunk)
    reply = b"".join(chunks).decode("utf-8")
    head, sep, body = reply.partition("\r\n\r\n")
    hidden = {h.lower() for h in (*ALWAYS_HIDDEN, *hide)}
    lines = [line for line in head.split("\r\n") if line.split(":", 1)[0].strip().lower() not in hidden]
    return "\n".join(lines) + ("\n\n" if sep else "") + body.replace("\r\n", "\n")


def replay(hide: tuple[str, ...] | list[str] = (), request_file: str = "request.txt", response_file: str = "response.txt") -> str:
    """A card's proof: send the card's request.txt to the shop and check the reply is exactly its
    response.txt. Returns the reply, so the proof can print the answer it shows (a status code, say)."""
    with open(request_file, encoding="utf-8") as f:
        request = f.read()
    with open(response_file, encoding="utf-8") as f:
        shown = f.read()
    real = exchange(request, hide)
    if real != shown:
        # One line, so the checker's report shows all of it.
        raise AssertionError(f"the card's {response_file} isn't what the server sends, which is {real!r}")
    return real
