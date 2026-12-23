# Networking pack: content plan

The map for the Networking pack, a pack in the same app as Python and SQL. It
explains how the internet actually works, from "what is an IP address" to
"what happens when you type a URL", for people who use it all day but never
looked inside. One idea per card. The writers work from this file, so change
it here first.

**Status:** plan approved by Aayush. Waves 1–5 cover topics 1–13 (the URL
series included); wave 6 adds topics 14–17 (speed, APIs & JSON, email,
staying safe); wave 7 adds topics 18–21 (caching, encoding, hashes, and a
second series, a tiny chat server). 38 facts, 356 cards, on the pack picker. Built with it: the
checker's `proof` on any card type, `source` on concept cards, the offline
guard, and the pack's proof helper (`proofs/netlab.py`).

**Sources still to confirm (wave 1).** This container can't open any source
page (rfc-editor.org, CERN, Wikipedia and the rest fail at the network), so
wave 1's `source` fields are cited from memory of the RFCs and histories. The
facts written are only well-documented ones; details that are often disputed
(the time of the "LO" message, exact traffic shares) were left out. To confirm
before a public launch: every `net-history-*` card, and the RFC section numbers
in topics 1, 3–21 (waves 2–7 were cited the same way). Allowing rfc-editor.org (and home.cern, wikipedia.org) for
this environment would let a later wave check them for real.

## Who it's for

Someone who uses the internet all day and has never looked inside: no
networking, no maths beyond counting, maybe no code at all. Every idea starts
from zero, and jargon gets explained the first time it shows up (packet,
protocol, router, port...). Python appears only as a calculator and a
microscope: `ipaddress` does the subnet maths, a socket shows a real
connection. A card never assumes the reader knows Python; the code is short,
and the hook and explanation carry the idea.

By the end, the reader can explain what happens between pressing Enter and
seeing a page, read an IP address and a `/24`, tell TCP from UDP, read an HTTP
reply and its status code, and knows what their home router is really doing.

## How every card is checked ("never wrong", with no internet)

The checker has no internet and must never need it. Each card is one of three
kinds:

1. **Maths you can compute** (binary, hex, IPv4, IPv6, subnets, CIDR, network
   and broadcast addresses, private ranges, ports, status codes). The answer
   comes from Python's standard library: either the card's own `code` (a
   predict or syntax card), or a hidden `proof` on a card that shows no code
   (a quiz, a true/false, a fact). `ipaddress` for addresses and subnets,
   `int(..., 2)` / `format(..., 'b')` / `hex()` for binary and hex,
   `http.HTTPStatus` for status codes, `socket.getservbyname` only where
   the answer is the same on every system (better: just the numbers from the
   IANA registry, as `source`).
2. **Protocols you can watch, offline.** A proof (or the card's own code)
   starts a tiny server on 127.0.0.1 and talks to it for real:
   - **HTTP exchanges.** The card shows two pretend files, `request.txt` (what
     the browser sends) and `response.txt` (what the server sends back). Its
     proof calls `replay()` from `proofs/netlab.py`: a real `http.server`
     (the "chai shop", a three-page site) answers the request over a real TCP
     connection, and the reply must equal `response.txt` exactly. The `Date`
     header is always left out (it changes every second); a card may hide
     `Server` too, to fit, and then says so in its body.
   - **TCP, seen from Python.** A card's own code can open a real connection
     to itself (`socket.create_server` on port 0, then `create_connection`),
     or knock on a closed port and get a real `ConnectionRefusedError`. The
     card never prints the port the system picked.
3. **Concepts** (layers, DNS, TCP vs UDP, the handshake, TLS, routing, NAT,
   Wi-Fi, tools, history). Fact-checked against the RFC or a named source,
   written in the card's `source` field (`"RFC 9293, section 3.5"`). The app
   never shows it; the checker refuses a card that has no code, no proof and
   no source (`"sourceRequired": true` in `pack.json`). A card that has a
   proof can still carry a source for the words around the maths.

Checker rules that come with this (all in `scripts/verify_cards.py`, tested
in `scripts/test_proof.py`):

- `proof` works on every card type but cover: it prints the card's `answer`,
  or `True` on a card without one (a fact proves its claim). Its helpers
  (`proofs/`) are importable by proofs only, never by card code, so every
  piece of code a reader sees runs on its own in a real Python.
- **Offline guard:** code or a proof that opens a socket may only reach
  127.0.0.1 / localhost. Connecting anywhere else, or looking up any other
  name, fails the check. Such code runs 4 times and must print the same
  every time.
- Python version: CI runs 3.13. `is_private` changed for a few odd ranges in
  3.12/3.13, so cards about private addresses use the RFC 1918 ranges and
  `in ip_network(...)`, or `is_private` only on plain cases (10.x, 172.16.x,
  192.168.x, 8.8.8.8).

### Names and addresses on cards

- **Never a real stranger's address.** Example addresses come from the ranges
  set aside for documentation: `192.0.2.0/24`, `198.51.100.0/24`,
  `203.0.113.0/24` (RFC 5737) and `2001:db8::/32` for IPv6 (RFC 3849).
  Home networks use the private ranges (`192.168.1.x`, `10.x`). Well-known
  public addresses (`8.8.8.8`, `1.1.1.1`) only on fact cards, with a source.
- **Example names** end in `.example` (`chai.example`), reserved for examples
  by RFC 2606, so no card points at a real site by accident. One early card
  says so.
- Code names keep the light Indian flavour (`home_wifi`, `pune_office`,
  `virat_phone`, `chai_shop`); the UI stays in plain English (no Hindi or
  Hinglish words).

## Card types in this pack

- `predict`: "What does this print?" with `ipaddress` and friends:
  `ip_network("192.168.1.0/24").num_addresses`, `int("11000000", 2)`.
- `quiz`: concept questions (source) and maths questions (proof). "Which is
  better?" questions (HTTP or HTTPS for a login form) are two-option quizzes:
  the pack's `pick` cards would be checked with ruff, and that's about code
  style, not about choosing a protocol.
- `truefalse`: "A /25 holds half the addresses of a /24" (proof), "UDP checks
  that every packet arrived" (source).
- `bug`: spot the bug in a subnet plan. Two subnets that overlap (the plan's
  check prints `True`), or an address with host bits set (`ValueError`).
- `order`: put it in order. Concept sequences become a tiny Python story whose
  lines depend on each other (split the URL, look the name up, connect), so
  the checker proves only one order works.
- `syntax`: one idea with a 1–5 line example and its real output.
- `fact`: history and fun facts, sprinkled (zine mood), each with a source.
- `series`: the URL story, 6 parts (topic 13).

Aim per topic: at least 60% active cards (predict, quiz, true/false, bug,
order), the rest syntax and facts. Roughly 1 card in 8 wears a mood: `zine`
for history, `arcade` for binary games ("count to 31 on one hand").

## Example cards (each one passes the checker today)

Maths, the card's own code:

```json
{
  "id": "net-subnets-001",
  "type": "predict",
  "topic": "subnets",
  "level": 1,
  "hook": "Your home network ends in /24. How many addresses?",
  "code": "from ipaddress import ip_network\nnet = ip_network(\"192.168.1.0/24\")\nprint(net.num_addresses)",
  "options": ["24", "254", "256", "1024"],
  "answer": "256",
  "explanation": "/24 fixes the first 24 bits, leaving 8 free: 2 to the 8th is 256."
}
```

A real HTTP exchange, proved on a local server:

```json
{
  "id": "net-http-010",
  "type": "quiz",
  "topic": "http",
  "level": 1,
  "hook": "You asked for a page that isn't there. What comes back?",
  "files": {
    "request.txt": "GET /missing HTTP/1.1\nHost: chai.example\n\n",
    "response.txt": "HTTP/1.1 404 Not Found\nConnection: close\nContent-Type: text/plain\nContent-Length: 14\n\n404 Not Found\n"
  },
  "options": ["200", "301", "404"],
  "answer": "404",
  "explanation": "404 means the server is fine, but it has nothing at that address.",
  "proof": "from netlab import replay\nprint(replay(hide=[\"Server\"]).split()[1])"
}
```

A concept, with its source:

```json
{
  "id": "net-tcpudp-004",
  "type": "quiz",
  "topic": "tcpudp",
  "level": 1,
  "hook": "A file download loses one packet. Who notices?",
  "options": ["TCP", "UDP", "Nobody"],
  "answer": "TCP",
  "explanation": "TCP numbers every byte and resends what never got an answer.",
  "source": "RFC 9293, section 3.10.7.4 (retransmission)"
}
```

## The topics

Card counts are targets. "Check" says which of the three kinds a topic leans on.

### 1. What a network is (≈12 cards; concepts)
Two computers and a cable; a network is things that can send each other
messages. Packets (a message cut into small numbered pieces). Protocols: rules
both sides agree on. The internet as a network of networks: your home network,
your ISP's, others', joined by routers. Clients and servers. Undersea cables
(fact). The layers, light: link, internet, transport, application, as
envelopes inside envelopes (RFC 1122). One "try it" nudge: `ping` your router
(the reader runs it, the card doesn't).

### 2. Bits, bytes and binary (≈16 cards; maths)
A bit is 0 or 1; a byte is 8 bits; why 8 bits count to 255. Reading binary
(`int("1010", 2)`), writing it (`format(10, "08b")`), place values 128 → 1.
Hex as short binary (`0xff`, `hex(255)`), since MAC and IPv6 addresses use it.
Kilobit vs kilobyte: why your "100 Mbps" plan downloads at about 12 MB/s
(proof: 100 / 8). Arcade-mood binary games.

### 3. IP addresses, v4 then v6 (≈20 cards; maths + concepts)
An IP address is where packets are delivered. IPv4: four numbers 0–255,
really 32 bits (`int(ip_address(...))`, binary of each part). Why 256 is
impossible in a part. About 4.3 billion addresses (`2**32`) and why they ran
out (IANA's last blocks, 2011). Private vs public (RFC 1918's three ranges,
`is_private` on plain cases). `127.0.0.1` is you (loopback). IPv6: 128 bits,
written in hex, `::` squashes zeros (`exploded` / `compressed`), and how many
addresses that is (proof). Your phone has both.

### 4. Subnets and CIDR (≈24 cards; maths)
A subnet is a slice of addresses that share a start. `/24` means "the first 24
bits are fixed" and how many addresses each size holds (`num_addresses`;
/24 → 256, /25 → 128, /30 → 4). Usable hosts: the network and broadcast
addresses are taken (`network_address`, `broadcast_address`, minus 2). Is
this address in that subnet (`in`)? The subnet mask as another way to write
`/24` (`netmask`). Splitting a network (`subnets(new_prefix=...)`). Spot the
bug in a subnet plan: overlaps (`overlaps`), host bits set (`ValueError`).

### 5. Ports and sockets (≈16 cards; maths + watch)
One address, many programs: ports are numbered doors (0–65535, proof:
`2**16 - 1`). Well-known ones: 80 HTTP, 443 HTTPS, 53 DNS, 22 SSH (IANA
registry as source). A socket is one end of a conversation: address + port.
Watch it: a program listens, another connects (real sockets on 127.0.0.1),
knocking on a closed door gives `ConnectionRefusedError`. Why the system picks
the client's port for you.

### 6. TCP vs UDP, and the handshake (≈18 cards; concepts + watch)
Two ways to send: TCP (a phone call: connected, ordered, resent if lost) and
UDP (postcards: quick, no promises). Which one for a video call, a file
download, a game, DNS. The three-way handshake SYN, SYN-ACK, ACK (order
card). Sequence numbers and resending. Closing with FIN. Watch it: connect and
close real TCP sockets; send a UDP datagram to yourself. Sources: RFC 9293
(TCP), RFC 768 (UDP).

### 7. DNS (≈20 cards; concepts)
Names for people, numbers for computers: DNS turns `chai.example` into an
address. The phone-book picture, then the real path: your resolver, the root,
`.example`'s servers, the answer, and caching with a TTL. Record types A,
AAAA, CNAME, MX (quiz). Before DNS, one shared `HOSTS.TXT` file (fact). Your
own computer's hosts file and `localhost` (watch: `gethostbyname("localhost")`
is the one lookup the offline guard allows). Sources: RFC 1034, RFC 1035.

### 8. HTTP and status codes (≈28 cards; watch + maths)
HTTP is a conversation in plain text: a request line, headers, a blank line,
maybe a body; then a status line, headers, a body. Real exchanges with the
chai shop: `GET /menu` (200 and the menu), `HEAD` (headers, no body), a page
that moved (301 + `Location`), a missing page (404), an unsupported method
(501). Status code families 1xx–5xx and famous codes (`HTTPStatus(n).phrase`,
including 418 I'm a Teapot, an April Fools' RFC). Methods GET and POST, `Host`
header, `Content-Length` counts bytes (proof). Source: RFC 9110.

### 9. HTTPS and TLS (≈16 cards; concepts)
HTTP in a locked box: anyone on the path can read plain HTTP, nobody can read
HTTPS. What TLS adds: privacy, proof of who the server is (certificates), and
tamper checks. The padlock, and what it doesn't mean (a site can be locked and
still a scam). The TLS handshake, light, after TCP's. HTTP vs HTTPS for a login
form (which is better?). Port 443. Sources: RFC 8446 (TLS 1.3), RFC 9110.

### 10. Routing and NAT, and your home router (≈18 cards; concepts + maths)
Routers pass packets hop by hop, each choosing the next step from a table;
the longest matching prefix wins (proof with `ipaddress`). TTL counts hops
down so lost packets die (and how `traceroute` uses that). Your home router
is a router, a switch, a Wi-Fi access point and a NAT box in one. NAT: many
private addresses share one public one, the router keeping a table of who
asked for what. Why your laptop says 192.168.1.5 but websites see another
address. DHCP hands out addresses. Sources: RFC 1812, RFC 3022, RFC 2131.

### 11. Wi-Fi and Ethernet, light (≈10 cards; concepts)
The last few metres: Ethernet over a cable, Wi-Fi over radio. MAC addresses
(48 bits, hex: proof), 2.4 GHz vs 5 GHz (reach vs speed), why walls and
microwaves matter, why a cable is steadier. Sources: IEEE 802.3, IEEE 802.11.

### 12. Tools: ping, traceroute, curl (≈12 cards; concepts)
Concept cards, since the checker is offline: what each tool shows and how to
read it. `ping` (echo request/reply, time in ms), `traceroute` (each hop, TTL
trick), `curl -I` (the headers from topic 8: a card shows the real exchange
with the chai shop and says "this is what `curl` prints"). "Try it" nudges to
run them on your own machine. Sources: RFC 792 (ICMP), the tools' man pages.

### 13. Type a URL, press Enter (a 6-part series; watch + concepts)
"What happens when you type a URL and press Enter". Each part's code stands
alone and runs offline; the finale is a try-it program (≤ 12 lines) that does
the whole trip against itself on 127.0.0.1.

1. Read the URL: scheme, host, path (`urllib.parse.urlsplit`).
2. Find the address: DNS (a pretend phone book as a dictionary, and the
   real `localhost` lookup).
3. Knock: the TCP handshake (a real connection to yourself).
4. Lock it: TLS (concept part, quiz with source).
5. Ask: the HTTP request in plain text, and the reply's status line.
6. Try it: the whole trip, server and browser in one program.

Plus an order card: "DNS, TCP, TLS, HTTP: put the trip in order".

### 14. Speed: bandwidth & latency (≈12 cards; maths)
Bandwidth (how much a second) vs latency (how long one trip takes): download
times (bytes × 8 ÷ Mbps), round trips adding up, a geostationary satellite's
round trip, why calls care about delay, packets of at most 1,500 bytes
(`math.ceil`). Sources: RFC 2330, ITU-T G.114, RFC 894.

### 15. APIs & JSON (≈13 cards; watch + maths)
The chai shop grows an API: `/api/menu` and `/api/price?item=chai` answer in
JSON (`proofs/netlab.py`), so exchange cards replay it like topic 8's.
`json.loads`/`json.dumps`, double quotes only, `true`/`null`, a dict in a
dict, `urlencode`, 404s with a JSON reason. Source: RFC 8259.

### 16. Email (≈10 cards; concepts)
SMTP sends, IMAP reads, MX records, the SMTP conversation as an order card,
header names ignore case (`email.message`), why From is easy to fake, SPF,
DKIM and DMARC, port 587. Sources: RFC 5321, 5322, 9051, 6409, 7208, 6376,
7489.

### 17. Firewalls, VPNs & staying safe (≈10 cards; concepts + maths)
Firewall rules (a list check in Python), dropped vs refused, a link whose
real host hides after an `@` (`urlsplit`), a substring check that lets a fake
host through (bug card), what a VPN does and doesn't hide, what café Wi-Fi
sees under HTTPS, DDoS, SSH's port 22. Sources: NIST SP 800-41, RFC 3986,
4301, 8446, 6066, 4732, 4253.

### 18. Caching & CDNs (≈14 cards; watch + concepts)
A cache as a dictionary (hit and miss), `Cache-Control: max-age`, ETags,
`If-None-Match` and 304 Not Modified watched on the chai shop's `/specials`
page (`proofs/netlab.py`), stale copies and hard refreshes, CDNs and the
milliseconds a nearby copy saves, what never to cache. Sources: RFC 9111,
RFC 9110 (ETag, If-None-Match, 304).

### 19. Encoding & compression (≈14 cards; maths + watch)
Bytes on the wire (a real loopback send), ASCII with `ord`, `.hex()`,
base64 (and that it's no lock), percent-encoding with `quote`/`unquote`,
`\r\n` line ends read from the chai shop, deflate/gzip (repeats shrink,
random-looking data doesn't, nothing lost), Accept-Encoding. Sources:
RFC 20, 4648, 3986, 1951, 1952, 9110, 9112.

### 20. Hashes, passwords & keys (≈15 cards; maths)
SHA-256 with `hashlib`: fixed length, one letter changes everything, no way
back; storing password hashes, salts, slow hashes (PBKDF2), checking a
download, hashing in pieces (order card), HMAC catching an edit, symmetric
vs public-key, MD5 collisions (a real 2004 pair in the proof). Sources:
FIPS 180-4, NIST SP 800-63B, RFC 8018, 2104, 4949, 8446, 6151.

### 21. Build a tiny chat server (a 6-part series + 2 cards; watch)
Ravi's server and Asha's client on 127.0.0.1: open a door
(`create_server`, port 0), accept a call, bytes not text (bug card), `recv`
and `decode`, replies on the same line, and a 12-line try-it finale where
an empty `recv` means someone left. After it: TCP is a stream (two sends can
arrive in one read) and what `recv(1024)` means. `socketpair()` stands in
for the setup in the middle parts to keep each to 7 lines.

## History and fun facts (sprinkled, zine mood, each with a source)

About 30 across the waves, one every 5 path cards. First ones:

- ARPANET's first message, 29 October 1969: UCLA tried to send "LOGIN" to
  SRI; the system crashed after "LO" (Leonard Kleinrock's account).
- 1 January 1983, flag day: ARPANET switched to TCP/IP (RFC 801, the
  transition plan).
- Tim Berners-Lee's first website, at CERN, 1991 (CERN's history of the web).
- The "room 404" story: the WWW's office at CERN was room 404, hence the code.
  A myth: 4xx simply means "the client's mistake" (RFC 9110, section 15), and
  the card says so plainly.
- 418 I'm a Teapot: an April Fools' RFC (RFC 2324, 1998).
- Before DNS, every computer on ARPANET used one shared file, HOSTS.TXT.
- The first `.com` name, symbolics.com, 1985.
- IANA handed out its last IPv4 blocks in February 2011.
- `ping` was written in a night in 1983 (Mike Muuss) and named after sonar.
- Ethernet began as a 1973 memo at Xerox PARC (Bob Metcalfe).
- "Wi-Fi" isn't short for anything: a brand name chosen in 1999.
- Almost all traffic between continents runs through undersea cables.
- Vint Cerf and Bob Kahn's 1974 paper that became TCP/IP.

Every fact is checked against its named source while writing; one that can't
be pinned to a source isn't written.

## Waves (about 50 cards each)

| Wave | Topics | Cards | Also |
|---|---|---|---|
| 1 | 1 network, 2 binary, 3 IP addresses + 8 facts | ≈ 56 | pack goes on the picker |
| 2 | 4 subnets & CIDR, 5 ports & sockets + 6 facts | ≈ 46 | |
| 3 | 6 TCP vs UDP, 7 DNS + 6 facts | ≈ 44 | |
| 4 | 8 HTTP, 9 HTTPS & TLS + 6 facts | ≈ 50 | |
| 5 | 10 routing & NAT, 11 Wi-Fi, 12 tools, 13 URL series + 4 facts | ≈ 50 | |
| 6 | 14 speed, 15 APIs & JSON, 16 email, 17 staying safe + 4 facts | ≈ 49 | the chai shop gets a JSON API |
| 7 | 18 caching, 19 encoding, 20 hashes, 21 chat series + 4 facts | ≈ 55 | the chai shop gets a cacheable page |

About 355 cards in all. Levels: 1 for waves 1–2, 2 for waves 3–5, 3 for waves 6–7.

## Decisions so far

- Name and tagline kept. On the web preview the poster title cuts off
  ("Networ…"): React Native Web ignores `adjustsFontSizeToFit`, while
  Android and iOS shrink it to fit.

## Open questions for Aayush

1. **Name and tagline** on the picker: "Networking", "How the internet really
   works, from IP to HTTPS". Keep?
2. **HTTP exchanges as two pinned notes** (`FILE: request.txt`,
   `FILE: response.txt`) work today with no app change. A nicer look ("YOU
   SEND" / "SERVER REPLIES" bubbles) would be a small app change later; worth
   it?
3. **Sources:** this container can't open rfc-editor.org. I'll check each
   RFC claim through the web-fetch tool while writing; if that can't reach it
   either, I'll cite sections from my own knowledge of the RFCs and flag those
   cards in the wave's notes, unless you'd rather allow that host.
