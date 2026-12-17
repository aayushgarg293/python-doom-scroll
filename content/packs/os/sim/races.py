"""Race conditions: every way two (or more) threads' steps can take turns.

`count = count + 1` is three steps for the CPU: load the count into the thread's
own register, add one, store it back. A thread is a list of steps:

    ("load",)      register = count
    ("add", n)     register = register + n
    ("store",)     count = register
    ("lock",)      wait until nobody holds the lock, then take it
    ("unlock",)    let go of the lock

`outcomes` tries every interleaving the CPU could pick and returns the final
counts that can happen.
"""

from __future__ import annotations

INCREMENT = [("load",), ("add", 1), ("store",)]
LOCKED_INCREMENT = [("lock",), *INCREMENT, ("unlock",)]


def increments(times: int = 1, locked: bool = False) -> list:
    """One thread doing count = count + 1, `times` times."""
    return (LOCKED_INCREMENT if locked else INCREMENT) * times


def _explore(threads, start):
    finals = []
    stuck = []

    def step(pcs, regs, count, holder):
        moved = False
        for t, prog in enumerate(threads):
            pc = pcs[t]
            if pc == len(prog):
                continue
            op = prog[pc]
            r, c, h = list(regs), count, holder
            if op[0] == "lock":
                if h is not None:
                    continue  # blocked: someone else holds the lock
                h = t
            elif op[0] == "unlock":
                h = None
            elif op[0] == "load":
                r[t] = c
            elif op[0] == "add":
                r[t] = r[t] + op[1]
            elif op[0] == "store":
                c = r[t]
            else:
                raise ValueError(f"unknown step {op!r}")
            moved = True
            p = list(pcs)
            p[t] += 1
            step(tuple(p), tuple(r), c, h)
        if not moved:
            if all(pcs[t] == len(threads[t]) for t in range(len(threads))):
                finals.append(count)
            else:
                stuck.append(count)

    step(tuple(0 for _ in threads), tuple(0 for _ in threads), start, None)
    return finals, stuck


def outcomes(threads: list, start: int = 0) -> list[int]:
    """Every final count that some interleaving gives, smallest first."""
    finals, _ = _explore(threads, start)
    return sorted(set(finals))


def interleavings(threads: list, start: int = 0) -> int:
    """How many different interleavings run to the end."""
    finals, _ = _explore(threads, start)
    return len(finals)


def ways_to_get(value: int, threads: list, start: int = 0) -> int:
    """How many interleavings end with this count."""
    finals, _ = _explore(threads, start)
    return finals.count(value)
