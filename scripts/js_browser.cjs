// Browser cards: a card whose files hold an index.html runs its main.js on that
// page. Loaded by js_prelude.cjs, never shown. scripts/verify_cards.py reads
// what it reports.
//
// - The page is built in jsdom, a pretend browser for Node, and the window's
//   names (document, window, localStorage, Event…) are made global, so main.js
//   runs as if a <script> at the end of the body had loaded it.
// - fetch() gets the card's own files, as a small web server would: a missing
//   one is a 404, and nothing goes out to the internet.
// - The card's actions (clicks, typing a letter at a time) arrive on stdin as JSON. Each runs once
//   the program has finished everything it started (timers, fetches), so a
//   click lands on a page that has settled.
// - await outside a function is refused, as a browser refuses it in a classic
//   <script> (Node would allow it).
// - An error inside an event handler is reported to the console, as a browser
//   does; here it ends the run like any crash, so a card can name it.
// - When the run ends well, the page is written out the way DevTools' Elements
//   panel shows it: one element a line, indented, without the <script> tag.

const fs = require('node:fs');
const path = require('node:path');

let JSDOM;
let VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require('jsdom'));
} catch {
  process.stderr.write('\n@@card-browser jsdom is not installed: run npm ci\n');
  process.exit(72);
}

const ORIGIN = 'https://chai.example/';

// <script src="main.js"> loads a classic script, where a browser refuses await outside a function (only
// type="module" scripts allow it). Node would run it anyway, so the card would pass here and fail there.
const SCRIPT = process.argv[1];
try {
  new (require('node:vm').Script)(fs.readFileSync(SCRIPT, 'utf8'), { filename: 'main.js' });
} catch (error) {
  if (/await is only valid/.test(String(error && error.message))) {
    process.stderr.write(
      '\n@@card-browser a page\'s script can\'t use await outside a function: put it in an async function and call it\n',
    );
    process.exit(74);
  }
}
const html = fs.readFileSync('index.html', 'utf8');
const virtualConsole = new VirtualConsole();
virtualConsole.forwardTo(console, { jsdomErrors: 'none' });
// An error in an event handler: the browser logs it in the console; the card treats it as the crash it is.
// For a card's traceback, any crash is written as a browser's console writes it ("Uncaught TypeError: …"
// and the "at" lines in the card's own files), not as Node would.
const plainCrash = process.env.CARD_PLAIN_CRASH === '1';
// Fetching and parsing take several steps inside Node; keep enough of the stack to reach the card's own lines.
Error.stackTraceLimit = 50;

function consoleSays(error, uncaught) {
  const stack = String((error && error.stack) || error).split('\n');
  const at = error && error.name ? stack.findIndex((line) => line.startsWith(`${error.name}:`)) : 0;
  if (at > 0) {
    // A SyntaxError found while loading: Node quotes the line with a ^ under the spot; a browser names the spot.
    const file = (stack[0].match(/([^/\s]+\.js):(\d+)$/) || []).slice(1);
    const column = (stack[2] || '').indexOf('^') + 1;
    const where = file.length ? ` (at ${file[0]}:${file[1]}${column ? `:${column}` : ''})` : '';
    process.stderr.write(`${uncaught} ${error.name}: ${error.message}${where}\n`);
    process.exit(1);
  }
  const own = stack
    .filter((line, i) => i === 0 || !/node_modules|js_browser\.cjs|\(node:|at node:/.test(line))
    .map((line) => line.replace(/^(\s+at )Object\.<anonymous> \((.*)\)$/, '$1$2'));
  process.stderr.write(`${uncaught} ${own.join('\n')}\n`);
  process.exit(1);
}
if (plainCrash) {
  process.on('uncaughtException', (error) => consoleSays(error, 'Uncaught'));
  process.on('unhandledRejection', (error) => consoleSays(error, 'Uncaught (in promise)'));
}
virtualConsole.on('jsdomError', (error) => {
  if (/Not implemented: HTMLFormElement(\.prototype\.|'s )(requestSubmit|submit)/.test(String(error && error.message))) {
    // A browser would send the form and load a new page, wiping this one: almost always a missing preventDefault().
    process.stderr.write('\n@@card-browser the form was sent, so a browser would load a new page here: call event.preventDefault() in the submit handler\n');
    process.exit(73);
  }
  const cause = error && error.cause !== undefined ? error.cause : error;
  if (plainCrash) consoleSays(cause, 'Uncaught');
  setImmediate(() => {
    throw cause;
  });
});
// Scripts in the page don't run in jsdom: main.js is run by Node, after the page is built.
const dom = new JSDOM(html, { url: ORIGIN, virtualConsole, pretendToBeVisual: true });
const { window } = dom;

// Node has its own versions of a few browser names. The page's must win for these, since they belong
// to the page: its storage, and the events its elements dispatch (Node's Event can't reach jsdom's).
const PAGE_OWNS = new Set(['localStorage', 'sessionStorage', 'navigator', 'Event', 'EventTarget', 'CustomEvent', 'FormData']);
for (const name of Object.getOwnPropertyNames(window)) {
  if ((name in globalThis && !PAGE_OWNS.has(name)) || name === 'undefined') continue;
  Object.defineProperty(globalThis, name, {
    configurable: true,
    get: () => window[name],
    set: (value) => {
      window[name] = value;
    },
  });
}
globalThis.window = window;
globalThis.document = window.document;

const TYPES = { '.json': 'application/json', '.txt': 'text/plain', '.html': 'text/html', '.js': 'text/javascript' };

// A real fetch always waits for the network, so its promise is still pending when the line after it runs.
function fetchFile(input) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      answerFetch(input).then(resolve, reject);
    }, 0);
  });
}

async function answerFetch(input) {
  const url = new URL(String(input && input.url ? input.url : input), ORIGIN);
  if (url.origin !== new URL(ORIGIN).origin) throw new TypeError('Failed to fetch');
  const name = decodeURIComponent(url.pathname.slice(1));
  if (!/^[\w.-]+$/.test(name) || !fs.existsSync(name)) {
    return new Response('Not Found', { status: 404, statusText: 'Not Found', headers: { 'content-type': 'text/plain' } });
  }
  const type = TYPES[path.extname(name)] || 'text/plain';
  return new Response(fs.readFileSync(name), { status: 200, statusText: 'OK', headers: { 'content-type': type } });
}
globalThis.fetch = fetchFile;
window.fetch = fetchFile;

// The reader's actions, run one at a time whenever the program has nothing left to do. Typing is one
// step a letter, as keys are: what was in the box is replaced (as if selected first), and each letter
// fires its own input event, the box holding 'R', then 'Ri', 'Riy', 'Riya'.
const actions = JSON.parse(fs.readFileSync(0, 'utf8') || '[]').flatMap((action) =>
  'type' in action
    ? [...action.type].map((_, i) => ({ into: action.into, value: [...action.type].slice(0, i + 1).join('') }))
    : [action],
);
function find(selector) {
  const element = window.document.querySelector(selector);
  if (!element) {
    process.stderr.write(`\n@@card-browser nothing on the page matches ${selector}\n`);
    process.exit(71);
  }
  return element;
}
function act(action) {
  if ('click' in action) {
    find(action.click).click();
  } else {
    const field = find(action.into);
    field.value = action.value;
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
  }
}
// Node says "nothing left to do" again only if the last round scheduled something, so each action is scheduled.
process.on('beforeExit', () => {
  const action = actions.shift();
  if (action) setImmediate(() => act(action));
});

const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const WIDTH = 34;

function escape(text, quote) {
  const out = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return quote ? out.replace(/"/g, '&quot;') : out;
}

function openTag(element) {
  const attrs = [...element.attributes].map((a) => (a.value === '' ? ` ${a.name}` : ` ${a.name}="${escape(a.value, true)}"`));
  return `<${element.localName}${attrs.join('')}>`;
}

// One element, as DevTools shows it: on one line if it fits and holds only text, else opened, its children indented, closed.
function lines(node, indent) {
  if (node.nodeType === window.Node.TEXT_NODE) {
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    return text ? [indent + escape(text)] : [];
  }
  if (node.nodeType !== window.Node.ELEMENT_NODE || node.localName === 'script') return [];
  const open = openTag(node);
  if (VOID.has(node.localName)) return [indent + open];
  const close = `</${node.localName}>`;
  const kids = [...node.childNodes].filter(
    (k) => k.nodeType === window.Node.ELEMENT_NODE ? k.localName !== 'script' : k.textContent.trim() !== '',
  );
  const onlyText = kids.every((k) => k.nodeType === window.Node.TEXT_NODE);
  if (onlyText) {
    const text = escape(node.textContent.replace(/\s+/g, ' ').trim());
    const one = `${indent}${open}${text}${close}`;
    if (one.length <= WIDTH || !text) return [one];
  }
  return [indent + open, ...kids.flatMap((k) => lines(k, `${indent}  `)), indent + close];
}

process.on('exit', (code) => {
  if (code !== 0) return;
  const page = [...window.document.body.childNodes].flatMap((n) => lines(n, '')).join('\n');
  process.stderr.write(`\n@@card-page ${JSON.stringify(page)}\n`);
});
