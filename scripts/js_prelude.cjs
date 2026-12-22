// Loaded before a JavaScript card's code (node --require), never shown on a card.
// scripts/verify_cards.py reads what it reports.

// A crash anywhere, even inside a promise or a setTimeout, ends the run with a
// line naming the error, so the checker can compare it with the card's `error`.
function report(error) {
  const name =
    error !== null && typeof error === 'object' && typeof error.name === 'string' ? error.name : 'a thrown value';
  process.stderr.write(`\n@@card-error ${name}\n`);
  process.exit(70);
}
// For a card's `traceback` the checker runs the code again with CARD_PLAIN_CRASH set, and Node
// prints the crash its own way, as a learner sees it.
if (process.env.CARD_PLAIN_CRASH !== '1') {
  process.on('uncaughtException', report);
  process.on('unhandledRejection', report);
}

// Cards with a `seed`: Math.random gives one fixed sample run (mulberry32).
const seed = process.env.CARD_SEED;
if (seed !== undefined && seed !== '') {
  let state = Number(seed) >>> 0;
  Math.random = function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Trace cards: the checker sets CARD_TRACE to record the loop's table (scripts/js_trace.cjs).
if (process.env.CARD_TRACE) {
  require('./js_trace.cjs');
}

// Browser cards: a page (index.html) in the card's folder means main.js runs on it (scripts/js_browser.cjs).
if (require('node:fs').existsSync('index.html')) {
  require('./js_browser.cjs');
}
