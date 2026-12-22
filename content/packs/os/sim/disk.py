"""Hard-disk timing and disk scheduling, after OSTEP ch. 37 (Hard Disk Drives).

Time for one request = seek + rotational delay + transfer. On average the
platter has to turn half way round, so the rotational delay is half a turn.
Sizes are in KB and rates in MB/s, with 1 MB = 1024 KB (OSTEP's own sums).
"""

from __future__ import annotations


def rotation_ms(rpm: int) -> float:
    """How long one full turn of the platter takes, in milliseconds."""
    return 60_000 / rpm


def avg_rotation_ms(rpm: int) -> float:
    """The average wait for the right spot to come round: half a turn."""
    return rotation_ms(rpm) / 2


def transfer_ms(size_kb: float, mb_per_s: float) -> float:
    """How long reading or writing `size_kb` takes once the head is in place."""
    return size_kb / 1024 / mb_per_s * 1000


def io_ms(seek_ms: float, rpm: int, size_kb: float, mb_per_s: float) -> float:
    """One whole request: seek, then wait for the platter, then transfer."""
    return seek_ms + avg_rotation_ms(rpm) + transfer_ms(size_kb, mb_per_s)


def rate_mb_s(size_kb: float, time_ms: float) -> float:
    """How fast data really moved: the size over the time it took."""
    return size_kb / 1024 / (time_ms / 1000)


def fcfs(start: int, tracks: list[int]) -> list[int]:
    """Serve requests in the order they came (first come, first served)."""
    return list(tracks)


def sstf(start: int, tracks: list[int]) -> list[int]:
    """Shortest seek first: always go to the nearest waiting track (ties: the lower one)."""
    left, at, order = list(tracks), start, []
    while left:
        nxt = min(left, key=lambda t: (abs(t - at), t))
        left.remove(nxt)
        order.append(nxt)
        at = nxt
    return order


def elevator(start: int, tracks: list[int], up: bool = True) -> list[int]:
    """The elevator: sweep one way serving every track on the way, then turn back.
    It turns at the last waiting track rather than the disk's edge (the LOOK form of SCAN)."""
    ahead = sorted(t for t in tracks if (t >= start if up else t <= start))
    behind = sorted(t for t in tracks if (t < start if up else t > start))
    if up:
        return ahead + behind[::-1]
    return ahead[::-1] + behind


def distance(start: int, order: list[int]) -> int:
    """Total tracks the head travels to serve `order` from `start`."""
    total, at = 0, start
    for t in order:
        total += abs(t - at)
        at = t
    return total
