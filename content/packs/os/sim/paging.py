"""Page replacement: FIFO, LRU and optimal, for a list of page references and a number of frames.

Each function returns a Paging: for every reference, whether it was a hit, and
what the frames hold afterwards (in frame order: a new page takes the evicted
page's frame, or the first empty one).
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class Paging:
    refs: list
    hits: list[bool]
    frames_after: list[list]  # what each frame holds after each reference (None = empty)

    @property
    def faults(self) -> int:
        return self.hits.count(False)

    @property
    def hit_count(self) -> int:
        return self.hits.count(True)

    @property
    def final(self) -> list:
        return [p for p in self.frames_after[-1] if p is not None]

    @property
    def marks(self) -> str:
        """One mark per reference: H for a hit, F for a fault."""
        return "".join("H" if h else "F" for h in self.hits)

    @property
    def evicted(self) -> list:
        """Pages thrown out, in order."""
        out = []
        for before, after in zip([[None] * len(self.frames_after[0])] + self.frames_after, self.frames_after):
            for old, new in zip(before, after):
                if old is not None and old != new:
                    out.append(old)
        return out


def _run(refs: list, frames: int, choose) -> Paging:
    """choose(slots, i, hits) picks the frame to empty for reference i, when every frame is full."""
    if frames < 1:
        raise ValueError("frames must be >= 1")
    slots: list = [None] * frames
    hits: list[bool] = []
    after: list[list] = []
    for i, page in enumerate(refs):
        if page in slots:
            hits.append(True)
        else:
            hits.append(False)
            slot = slots.index(None) if None in slots else choose(slots, i, hits)
            slots[slot] = page
        after.append(list(slots))
    return Paging(list(refs), hits, after)


def fifo(refs: list, frames: int) -> Paging:
    """Throw out the page that came in first (was loaded longest ago, however often it's been used since)."""
    def choose(slots, i, hits):
        def loaded(page):
            return max(j for j in range(i) if refs[j] == page and not hits[j])
        return min(range(len(slots)), key=lambda s: loaded(slots[s]))
    return _run(refs, frames, choose)


def lru(refs: list, frames: int) -> Paging:
    """Throw out the page that was used longest ago."""
    def choose(slots, i, hits):
        def last_use(page):
            return max(j for j in range(i) if refs[j] == page)
        return min(range(len(slots)), key=lambda s: last_use(slots[s]))
    return _run(refs, frames, choose)


def optimal(refs: list, frames: int) -> Paging:
    """Throw out the page that won't be needed for the longest time (needs to know the future).
    Ties (pages never used again) go to the lowest frame."""
    def choose(slots, i, hits):
        def next_use(page):
            for j in range(i + 1, len(refs)):
                if refs[j] == page:
                    return j
            return len(refs)
        return max(range(len(slots)), key=lambda s: (next_use(slots[s]), -s))
    return _run(refs, frames, choose)
