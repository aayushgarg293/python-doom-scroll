// Records a JavaScript trace card's table, the way scripts/tracecheck.py does
// for Python. Loaded by js_prelude.cjs when CARD_TRACE is set, never shown.
//
// CARD_TRACE is {"line": first line of the loop, "end": its closing line,
// "endColumn": where its closing } is, "watch": [names], "perPass": [the
// for…of / for…in variable], "inLoop": [a classic for loop's let variables]},
// lines counted from 1 and columns from 0 in
// main.js. Node's inspector (the debugger behind DevTools) stops at the loop's
// first line (or, if that line has nowhere to stop, like while (true), at the
// body's first statement), then steps over one statement at a time in that
// function, never into the functions it calls.
// A row is taken just before the loop starts, then each time a pass ends:
// when the run comes back to the loop's first line (the next round, or the
// check that stops it), or leaves the loop some other way (break, return, the
// end of the program), or comes back to the body's first statement (a loop
// like while (true) has no check to stop at). Loops inside the traced loop are
// part of its passes. A for…of or for…in variable lives only for its pass, so
// its value in a row is the one it had in the body. A classic for loop's
// `let i` can be read on the loop's line, but not after a break: there its
// value is the one it had in the body.
// Values are written as util.inspect writes them (text keeps its quotes);
// a name that doesn't exist yet, or not here, is MISSING.

const inspector = require('node:inspector');
const { inspect } = require('node:util');
const { writeSync } = require('node:fs');

const MISSING = '\u2013';
const MARK = '\u0000TRACE';
const { line, end, endColumn, watch, perPass = [], inLoop } = JSON.parse(process.env.CARD_TRACE);
const ownPass = watch.map((name) => perPass.includes(name));
const inLoopOnly = watch.map((name) => (inLoop ?? []).includes(name));
const INSPECT = Symbol.for('card.trace.inspect');
globalThis[INSPECT] = (value) => inspect(value);

const session = new inspector.Session();
session.connect();

// A same-thread session answers each message before post() returns.
function post(method, params) {
  let answer;
  let failure;
  session.post(method, params, (error, result) => {
    failure = error;
    answer = result;
  });
  if (failure) throw failure;
  return answer;
}

function values(frame) {
  return watch.map((name) => {
    const expression =
      `try { globalThis[Symbol.for('card.trace.inspect')](${name}) } ` +
      `catch (e) { e instanceof ReferenceError ? ${JSON.stringify(MISSING)} : '?' }`;
    const { result } = post('Debugger.evaluateOnCallFrame', { callFrameId: frame.callFrameId, expression, returnByValue: true });
    return typeof result.value === 'string' ? result.value : MISSING;
  });
}

const rows = [];
const state = { started: false, depth: 0, where: '', pending: false, last: null, bodyStart: null, done: false };

// The values as a pass ends; the loop's own variables keep the value they had in the body.
function endRow(frame) {
  const now = values(frame);
  return now.map((value, i) => {
    if (!state.last) return value;
    if (ownPass[i] || (inLoopOnly[i] && value === MISSING)) return state.last[i];
    return value;
  });
}

function finish(row) {
  if (state.pending && row) rows.push(row);
  state.pending = false;
  state.done = true;
  post('Debugger.disable'); // also lets the program run on
}

session.on('Debugger.paused', ({ params }) => {
  if (state.done) return;
  const frames = params.callFrames;
  const top = frames[0];
  const where = `${top.location.scriptId}:${JSON.stringify(top.functionLocation)}`;
  if (!state.started) {
    const first = top.location.lineNumber + 1;
    if (first < line || first > end || (first === end && top.location.columnNumber >= endColumn)) {
      // Node moved the breakpoint past a loop it can't stop in (one in a function never called).
      post('Debugger.resume');
      return;
    }
    // The breakpoint on the loop's first line: this function call is the one traced.
    state.started = true;
    state.depth = frames.length;
    state.where = where;
    for (const id of params.hitBreakpoints) post('Debugger.removeBreakpoint', { breakpointId: id });
    rows.push(values(top));
    if (top.location.lineNumber + 1 > line) {
      // Nowhere to stop on the loop's line: this is the body's first statement.
      state.bodyStart = `${top.location.lineNumber + 1}:${top.location.columnNumber}`;
      state.pending = true;
      state.last = rows[0];
    }
    post('Debugger.stepOver');
    return;
  }
  if (frames.length < state.depth) {
    // The traced function returned (a return inside the loop): its last values stand.
    finish(state.last);
    return;
  }
  if (frames.length > state.depth || where !== state.where) {
    post('Debugger.stepOut');
    return;
  }
  const at = top.location.lineNumber + 1;
  const col = top.location.columnNumber;
  if (at === line) {
    if (state.pending) rows.push(endRow(top));
    state.pending = false;
  } else if (at > line && (at < end || (at === end && col < endColumn))) {
    const spot = `${at}:${col}`;
    if (state.bodyStart === null) state.bodyStart = spot;
    else if (spot === state.bodyStart && state.pending) rows.push(endRow(top));
    state.pending = true;
    state.last = values(top);
  } else {
    finish(endRow(top));
    return;
  }
  post('Debugger.stepOver');
});

post('Debugger.enable');
post('Debugger.setBreakpointByUrl', { urlRegex: '(^|/)main\\.js$', lineNumber: line - 1, columnNumber: 0 });

process.on('exit', () => {
  if (!state.done && state.pending && state.last) rows.push(state.last);
  writeSync(1, `\n${MARK}${JSON.stringify({ loop: state.started, rows })}\n`);
});
