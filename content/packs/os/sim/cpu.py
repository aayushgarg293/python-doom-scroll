"""CPU scheduling on one core: first come first served, shortest job first, round robin.

Jobs are given as {name: burst} (all arrive at time 0, in the order listed) or
{name: (arrival, burst)}. Times are whole units ("ticks"). Every function returns
a Schedule: the timeline (one name per tick, "." for an idle tick) plus each job's
finish, turnaround (finish - arrival) and waiting time (turnaround - burst).

Ties are broken by arrival, then by the order the jobs are listed in.
"""

from __future__ import annotations

from dataclasses import dataclass
from fractions import Fraction
from itertools import pairwise


@dataclass
class Schedule:
    timeline: list[str]
    arrival: dict[str, int]
    burst: dict[str, int]

    @property
    def finish(self) -> dict[str, int]:
        return {job: max(t for t, name in enumerate(self.timeline) if name == job) + 1 for job in self.burst}

    @property
    def turnaround(self) -> dict[str, int]:
        return {job: self.finish[job] - self.arrival[job] for job in self.burst}

    @property
    def wait(self) -> dict[str, int]:
        return {job: self.turnaround[job] - self.burst[job] for job in self.burst}

    @property
    def response(self) -> dict[str, int]:
        """Ticks from arriving to first getting the CPU."""
        return {job: self.timeline.index(job) - self.arrival[job] for job in self.burst}

    @property
    def avg_wait(self) -> str:
        return _avg(self.wait.values())

    @property
    def avg_turnaround(self) -> str:
        return _avg(self.turnaround.values())

    @property
    def order(self) -> list[str]:
        """Jobs in the order they finish."""
        return sorted(self.burst, key=lambda job: self.finish[job])

    @property
    def strip(self) -> str:
        """The timeline as text, one letter per tick: AAABBC."""
        return "".join(self.timeline)

    @property
    def switches(self) -> int:
        """Context switches: times the CPU moves from one job to a different one."""
        busy = [name for name in self.timeline if name != "."]
        return sum(1 for a, b in pairwise(busy) if a != b)


def _avg(values) -> str:
    """An average the way a card shows it: 4, 4.5 or 3.33 (at most 2 decimals, exact when it can be)."""
    values = list(values)
    exact = Fraction(sum(values), len(values))
    if exact.denominator == 1:
        return str(exact.numerator)
    text = f"{float(exact):.2f}".rstrip("0").rstrip(".")
    return text


def _jobs(jobs: dict) -> tuple[list[str], dict[str, int], dict[str, int]]:
    names = list(jobs)
    arrival, burst = {}, {}
    for name, spec in jobs.items():
        if isinstance(spec, tuple):
            arrival[name], burst[name] = spec
        else:
            arrival[name], burst[name] = 0, spec
        if burst[name] < 1 or arrival[name] < 0:
            raise ValueError(f"job {name}: burst must be >= 1 and arrival >= 0")
    return names, arrival, burst


def fcfs(jobs: dict) -> Schedule:
    """First come, first served: each job runs to the end, in arrival order."""
    names, arrival, burst = _jobs(jobs)
    timeline: list[str] = []
    for job in sorted(names, key=lambda j: (arrival[j], names.index(j))):
        while len(timeline) < arrival[job]:
            timeline.append(".")
        timeline.extend([job] * burst[job])
    return Schedule(timeline, arrival, burst)


def sjf(jobs: dict) -> Schedule:
    """Shortest job first (non-preemptive): whenever the CPU is free, the shortest waiting job runs to the end."""
    names, arrival, burst = _jobs(jobs)
    timeline: list[str] = []
    left = list(names)
    while left:
        now = len(timeline)
        ready = [j for j in left if arrival[j] <= now]
        if not ready:
            timeline.append(".")
            continue
        job = min(ready, key=lambda j: (burst[j], arrival[j], names.index(j)))
        timeline.extend([job] * burst[job])
        left.remove(job)
    return Schedule(timeline, arrival, burst)


def srtf(jobs: dict) -> Schedule:
    """Shortest time to completion first (preemptive SJF): every tick, the job with the least work left runs."""
    names, arrival, burst = _jobs(jobs)
    remaining = dict(burst)
    timeline: list[str] = []
    while any(remaining.values()):
        now = len(timeline)
        ready = [j for j in names if arrival[j] <= now and remaining[j]]
        if not ready:
            timeline.append(".")
            continue
        job = min(ready, key=lambda j: (remaining[j], arrival[j], names.index(j)))
        timeline.append(job)
        remaining[job] -= 1
    return Schedule(timeline, arrival, burst)


def rr(jobs: dict, slice: int = 1) -> Schedule:
    """Round robin: jobs take turns from a queue, `slice` ticks at a time.

    A job that arrives while another runs joins the queue before the job whose
    turn just ended (the common textbook rule)."""
    if slice < 1:
        raise ValueError("slice must be >= 1")
    names, arrival, burst = _jobs(jobs)
    remaining = dict(burst)
    pending = sorted(names, key=lambda j: (arrival[j], names.index(j)))
    queue: list[str] = []
    timeline: list[str] = []

    def admit(now: int) -> None:
        while pending and arrival[pending[0]] <= now:
            queue.append(pending.pop(0))

    admit(0)
    while queue or pending:
        if not queue:
            timeline.append(".")
            admit(len(timeline))
            continue
        job = queue.pop(0)
        for _ in range(min(slice, remaining[job])):
            timeline.append(job)
            remaining[job] -= 1
            admit(len(timeline))
        if remaining[job]:
            queue.append(job)
    return Schedule(timeline, arrival, burst)
