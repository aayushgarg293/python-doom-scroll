"""The banker's algorithm: only hand out resources if everyone can still finish.

A state is: what's free now (`available`), what each process holds
(`allocation`) and the most it may ever ask for (`maximum`). Vectors are tuples,
one number per kind of resource, e.g. (printers, scanners). Processes are
checked in the order they are listed.
"""

from __future__ import annotations


def _sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def _add(a, b):
    return tuple(x + y for x, y in zip(a, b))


def _fits(a, b):
    return all(x <= y for x, y in zip(a, b))


def need(allocation: dict, maximum: dict) -> dict:
    """What each process may still ask for: maximum - allocation."""
    return {p: _sub(maximum[p], allocation[p]) for p in allocation}


def can_finish_now(available, allocation: dict, maximum: dict) -> list:
    """Processes whose whole remaining need fits in what's free right now."""
    n = need(allocation, maximum)
    return [p for p in allocation if _fits(n[p], available)]


def safe_order(available, allocation: dict, maximum: dict) -> list | None:
    """A safe order, or None if the state is unsafe. Each step picks the first
    listed process that can finish with what's free; when it finishes, it gives
    back everything it holds."""
    n = need(allocation, maximum)
    free = tuple(available)
    left = list(allocation)
    order = []
    while left:
        for p in left:
            if _fits(n[p], free):
                free = _add(free, allocation[p])
                order.append(p)
                left.remove(p)
                break
        else:
            return None
    return order


def is_safe(available, allocation: dict, maximum: dict) -> bool:
    return safe_order(available, allocation, maximum) is not None


def is_safe_order(order, available, allocation: dict, maximum: dict) -> bool:
    """Can the processes finish in exactly this order?"""
    n = need(allocation, maximum)
    free = tuple(available)
    if sorted(order) != sorted(allocation):
        return False
    for p in order:
        if not _fits(n[p], free):
            return False
        free = _add(free, allocation[p])
    return True


def grant(process, request, available, allocation: dict, maximum: dict) -> bool:
    """Would the banker hand over `request` to `process` now? Only if it's within
    the process's need, it's free right now, and the state afterwards is safe."""
    if not _fits(request, need(allocation, maximum)[process]) or not _fits(request, available):
        return False
    after = dict(allocation)
    after[process] = _add(allocation[process], request)
    return is_safe(_sub(available, request), after, maximum)
