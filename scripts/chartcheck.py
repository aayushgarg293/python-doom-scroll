"""Charts: the `chart` field (wave 21).

A card whose code draws a chart with Matplotlib (or with pandas' `.plot`, which draws with Matplotlib) stores
what the chart holds, and the app draws it in the card's own style. The checker runs the code with
Matplotlib's off-screen backend, so `plt.show()` opens nothing, then reads back what Matplotlib built:

    {"title": "Cups sold", "x": "day", "y": "cups",
     "marks": [{"kind": "bar", "x": ["Mon", "Tue", "Wed"], "y": [20, 35, 15]}]}

- `title`, `x` and `y` (the axis names) are left out when the code doesn't set them.
- `marks`, in the order the code drew them: `line`, `bar`, `scatter` or `hist`. A line, bar or scatter
  has one `x` per `y`; a histogram's `x` holds the bins' edges, one more than its counts in `y`.
  Text categories stay text; numbers are whole where they're whole, else rounded to 3 places.
- A mark has a `label` only when the chart shows a legend with it (`label=` and `plt.legend()`, or a
  pandas chart, which adds one itself).
- `ylim` [bottom, top] only when the code sets the y-range itself (`plt.ylim(95, 105)`), for the
  "misleading axis" cards.

On a bug card the chart is the broken code's: the symptom. The fix must draw a different one.

`plt.show()` ends a chart, as it does on screen: when its window closes, the next plot starts a new chart.
"""

from __future__ import annotations

import json
from typing import Callable

CHART_TYPES = {"syntax", "predict", "quiz", "truefalse", "bug"}
KINDS = {"line", "bar", "scatter", "hist"}
MAX_MARKS = 3
MAX_POINTS = 12
MAX_LABEL_CHARS = 8
WARN_TITLE_CHARS = 28
DRAWS = ("matplotlib", ".plot(")

# Runs a card's code saved as main.py, then describes every chart it drew. Histograms are told apart
# from bar charts by tagging what Axes.hist returns (pandas' histograms call it too).
WRAPPER = r"""
import builtins as _bi, json as _json, sys as _sys
import matplotlib as _mpl
_mpl.use('Agg')
import matplotlib.pyplot as _plt
from matplotlib.axes import Axes as _Axes
_hists = set()
_real_hist = _Axes.hist
def _hist(self, *args, **kwargs):
    out = _real_hist(self, *args, **kwargs)
    for bars in (out[2] if isinstance(out[2], list) else [out[2]]):
        _hists.add(id(bars))
    return out
_Axes.hist = _hist
from matplotlib.collections import PathCollection as _Dots
from matplotlib.lines import Line2D as _Line
from matplotlib.patches import Rectangle as _Rect

def _num(v):
    try:
        v = float(v)
    except (TypeError, ValueError):
        return str(v)
    if v != v:
        return None
    return int(round(v)) if abs(v - round(v)) < 1e-9 else round(v, 3)

def _names(ax):
    # Where text categories went: Matplotlib's own category axis, or the fixed ticks pandas labels.
    mapping = getattr(getattr(ax.xaxis, 'units', None), '_mapping', None)
    if mapping:
        return {float(v): str(k) for k, v in mapping.items()}
    # pandas keeps a table of tick → label behind its formatter. Its keys can be off by a rounding
    # slip (1.0000000000000002), which hides a label in pandas' own picture; read it rounded.
    table = getattr(getattr(ax.xaxis.get_major_formatter(), 'func', None), 'args', None)
    if table and isinstance(table[0], dict):
        return {round(float(k), 6): str(v) for k, v in table[0].items() if v}
    if type(ax.xaxis.get_major_locator()).__name__ == 'FixedLocator':
        ax.figure.canvas.draw()
        return {round(float(t), 6): l.get_text() for t, l in zip(ax.get_xticks(), ax.get_xticklabels()) if l.get_text()}
    return None

def _xs(values, names, snap=False):
    values = list(values)
    if values and all(isinstance(v, str) for v in values):
        return [str(v) for v in values]
    if names is not None:
        try:
            keys = [round(float(v), 6) for v in values]
        except (TypeError, ValueError):
            keys = []
        if snap and names:
            # Side-by-side bars sit a little left and right of their label: each takes the nearest one.
            near = [min(names, key=lambda n: abs(n - k)) for k in keys]
            if keys and all(abs(n - k) < 0.5 for n, k in zip(near, keys)):
                keys = near
        if keys and all(k in names for k in keys):
            return [names[k] for k in keys]
    return [_num(v) for v in values]

def _chart(ax):
    names = _names(ax)
    legend = ax.get_legend()
    shown = [t.get_text() for t in legend.get_texts()] if legend is not None else []
    owner = {}
    for bars in ax.containers:
        for patch in getattr(bars, 'patches', []):
            owner[id(patch)] = bars
    marks, done = [], set()
    for child in list(getattr(ax, '_children', ax.get_children())):
        if isinstance(child, _Line):
            mark = {'kind': 'line', 'x': _xs(child.get_xdata(orig=True), names), 'y': [_num(v) for v in child.get_ydata(orig=True)]}
            label = child.get_label()
        elif isinstance(child, _Rect) and id(child) in owner:
            bars = owner[id(child)]
            if id(bars) in done:
                continue
            done.add(id(bars))
            patches = list(bars.patches)
            heights = [_num(p.get_height()) for p in patches]
            if id(bars) in _hists:
                edges = [p.get_x() for p in patches] + ([patches[-1].get_x() + patches[-1].get_width()] if patches else [])
                mark = {'kind': 'hist', 'x': [_num(e) for e in edges], 'y': heights}
            else:
                mark = {'kind': 'bar', 'x': _xs([p.get_x() + p.get_width() / 2 for p in patches], names, snap=True), 'y': heights}
            label = bars.get_label()
        elif isinstance(child, _Dots):
            offsets = child.get_offsets()
            mark = {'kind': 'scatter', 'x': _xs([o[0] for o in offsets], names), 'y': [_num(o[1]) for o in offsets]}
            label = child.get_label()
        else:
            marks.append({'kind': type(child).__name__})
            continue
        if label and not str(label).startswith('_') and str(label) in shown:
            mark['label'] = str(label)
        marks.append(mark)
    chart = {}
    for key, text in (('title', ax.get_title()), ('x', ax.get_xlabel()), ('y', ax.get_ylabel())):
        if text:
            chart[key] = text
    if not ax.get_autoscaley_on():
        chart['ylim'] = [_num(v) for v in ax.get_ylim()]
    chart['marks'] = marks
    return chart

_charts = []
def _collect():
    for n in _plt.get_fignums():
        for ax in _plt.figure(n).axes:
            if getattr(ax, '_children', None) or ax.get_title():
                _charts.append(_chart(ax))
    _plt.close('all')
# A real plt.show() opens a window and waits; when it's closed, the next plot starts a new chart.
def _show(*args, **kwargs):
    _collect()
_plt.show = _show
_g = {'__name__': '__main__', '__builtins__': _bi}
try:
    exec(compile(open('main.py', encoding='utf-8').read(), 'main.py', 'exec'), _g)
except BaseException:
    import traceback as _tb
    _tb.print_exc()
finally:
    _sys.stdout.flush()
    _collect()
    _sys.__stderr__.write('\n@@CHART@@' + _json.dumps(_charts) + '\n')
"""

RunOnce = Callable[..., tuple]


def draws(card: dict) -> bool:
    """Whether a card's code (or fix) could draw a chart."""
    return any(isinstance(card.get(f), str) and any(d in card[f] for d in DRAWS) for f in ("code", "fix"))


def read(run_once: RunOnce, runner: list, card: dict, code: str) -> list | None:
    """Every chart the code drew (see WRAPPER), or None if they couldn't be read."""
    files = dict(card.get("files") or {})
    files["main.py"] = code
    _, _, stderr = run_once(runner, WRAPPER, card.get("stdin"), files, card.get("seed"))
    marker = stderr.rfind("@@CHART@@")
    if marker < 0:
        return None
    return json.loads(stderr[marker + len("@@CHART@@"):].strip())


def check_fields(card: dict, where: str, report) -> None:
    """The shape and size limits of a card's `chart` (the run itself is check_run's)."""
    ctype = card.get("type")
    if ctype not in CHART_TYPES:
        report.error(where, f"'chart' is for {', '.join(sorted(CHART_TYPES))} cards")
    if not isinstance(card.get("code"), str):
        report.error(where, "'chart' needs 'code': it's the chart the code draws")
        return
    if not draws(card):
        report.error(where, "'chart' needs code that draws one, with Matplotlib or pandas' .plot")
    chart = card["chart"]
    if not isinstance(chart, dict):
        report.error(where, "'chart' must be {\"marks\": [...], ...}: put in {} and the checker prints the real one")
        return
    if not chart:
        return  # a writer's placeholder: check_run prints the real chart
    marks = chart.get("marks")
    if not isinstance(marks, list) or not marks:
        report.error(where, "'chart' needs 'marks': copy it from the checker's error")
        return
    if len(marks) > MAX_MARKS:
        report.error(where, f"the chart has {len(marks)} marks (max {MAX_MARKS}): draw fewer lines or bar sets")
    for mark in marks:
        if not isinstance(mark, dict) or mark.get("kind") not in KINDS:
            kind = mark.get("kind") if isinstance(mark, dict) else mark
            report.error(where, f"the app can't draw a {kind!r} (it draws {', '.join(sorted(KINDS))})")
            continue
        ys = mark.get("y") or []
        if len(ys) > MAX_POINTS:
            report.error(where, f"a {mark['kind']} has {len(ys)} points (max {MAX_POINTS}): use less data")
        labels = [x for x in mark.get("x") or [] if isinstance(x, str)] + ([mark["label"]] if isinstance(mark.get("label"), str) else [])
        for label in labels:
            if len(label) > MAX_LABEL_CHARS:
                report.error(where, f"chart label {label!r} is {len(label)} characters (max {MAX_LABEL_CHARS}): shorten it")
        if any(isinstance(y, str) for y in ys):
            report.error(where, f"a {mark['kind']} has text for heights: the app draws numbers up the side (put the text along the bottom)")
        if any(y is None for y in ys):
            report.error(where, f"a {mark['kind']} has a gap (NaN): the app draws whole data only")
    title = chart.get("title")
    if isinstance(title, str) and len(title) > WARN_TITLE_CHARS:
        report.warn(where, f"chart title is {len(title)} characters (aim for {WARN_TITLE_CHARS} or fewer)")


def check_run(card: dict, where: str, runner: list, run_once: RunOnce, report, show: bool) -> None:
    """The card's chart must be exactly what the code draws (the broken code's, on a bug card)."""
    code = card.get("code")
    if not isinstance(code, str) or not isinstance(card.get("chart"), dict):
        return
    charts = read(run_once, runner, card, code)
    if charts is None:
        report.error(where, "couldn't read the chart back: the code may have stopped Python itself")
        return
    if show:
        print("[chart]\n" + "\n".join(json.dumps(c, ensure_ascii=False) for c in charts))
    if len(charts) != 1:
        report.error(where, f"the code draws {len(charts) or 'no'} chart{'s' if len(charts) > 1 else ''}: a card shows exactly one")
        return
    if card["chart"] != charts[0]:
        report.error(where, "the chart holds something else:\n" + json.dumps(charts[0], ensure_ascii=False))
    fix = card.get("fix")
    if card.get("type") == "bug" and isinstance(fix, str):
        fixed = read(run_once, runner, card, fix)
        if fixed == charts:
            report.error(where, "the fixed code draws the same chart as the broken code, so there's no visible bug")
