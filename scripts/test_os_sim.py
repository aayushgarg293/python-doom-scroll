"""Tests for the OS pack's simulators (content/packs/os/sim/), on textbook cases with known answers.

Every scheduling, paging, deadlock and race answer on an OS card comes from these
simulators, so they must agree with the books first.
Sources: OSTEP (Arpaci-Dusseau) chapters 7 and 22; Silberschatz, Galvin and Gagne,
Operating System Concepts, chapters on CPU scheduling, deadlocks, virtual memory and disks.
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "content" / "packs" / "os" / "sim"))

import addresses
import banker
import bits
import cpu
import disk
import paging
import races

BELADY = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
SILBERSCHATZ_REFS = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
ALLOC = {"P0": (0, 1, 0), "P1": (2, 0, 0), "P2": (3, 0, 2), "P3": (2, 1, 1), "P4": (0, 0, 2)}
MAXIMUM = {"P0": (7, 5, 3), "P1": (3, 2, 2), "P2": (9, 0, 2), "P3": (2, 2, 2), "P4": (4, 3, 3)}


class Scheduling(unittest.TestCase):
    def test_ostep_fifo_and_sjf(self):
        self.assertEqual(cpu.fcfs({"A": 10, "B": 10, "C": 10}).avg_turnaround, "20")
        self.assertEqual(cpu.fcfs({"A": 100, "B": 10, "C": 10}).avg_turnaround, "110")
        self.assertEqual(cpu.sjf({"A": 100, "B": 10, "C": 10}).avg_turnaround, "50")

    def test_ostep_stcf_with_late_arrivals(self):
        # A arrives at 0 needing 100; B and C arrive at 10 needing 10: STCF averages 50.
        s = cpu.srtf({"A": (0, 100), "B": (10, 10), "C": (10, 10)})
        self.assertEqual(s.avg_turnaround, "50")
        # Non-preemptive SJF can't help once A has started: 103.33.
        self.assertEqual(cpu.sjf({"A": (0, 100), "B": (10, 10), "C": (10, 10)}).avg_turnaround, "103.33")

    def test_silberschatz_waits(self):
        jobs = {"P1": 24, "P2": 3, "P3": 3}
        self.assertEqual(cpu.fcfs(jobs).avg_wait, "17")
        self.assertEqual(cpu.fcfs({"P2": 3, "P3": 3, "P1": 24}).avg_wait, "3")
        self.assertEqual(cpu.rr(jobs, slice=4).avg_wait, "5.67")
        self.assertEqual(cpu.sjf({"P1": 6, "P2": 8, "P3": 7, "P4": 3}).avg_wait, "7")

    def test_round_robin_queue_rule(self):
        s = cpu.rr({"A": (0, 5), "B": (1, 3), "C": (2, 1)}, slice=2)
        self.assertEqual(s.strip, "AABBCAABA")
        self.assertEqual(s.order, ["C", "B", "A"])
        self.assertEqual(cpu.rr({"A": 3, "B": 3}, slice=1).strip, "ABABAB")
        self.assertEqual(cpu.rr({"A": 3, "B": 3}, slice=1).switches, 5)

    def test_idle_cpu(self):
        self.assertEqual(cpu.fcfs({"A": (2, 1)}).strip, "..A")
        self.assertEqual(cpu.fcfs({"A": (2, 1)}).wait, {"A": 0})


class Paging(unittest.TestCase):
    def test_belady_anomaly(self):
        self.assertEqual(paging.fifo(BELADY, 3).faults, 9)
        self.assertEqual(paging.fifo(BELADY, 4).faults, 10)

    def test_silberschatz_string(self):
        self.assertEqual(paging.fifo(SILBERSCHATZ_REFS, 3).faults, 15)
        self.assertEqual(paging.lru(SILBERSCHATZ_REFS, 3).faults, 12)
        self.assertEqual(paging.optimal(SILBERSCHATZ_REFS, 3).faults, 9)

    def test_fifo_ignores_use_lru_does_not(self):
        refs = [1, 2, 3, 1, 4]
        self.assertEqual(paging.fifo(refs, 3).evicted, [1])
        self.assertEqual(paging.lru(refs, 3).evicted, [2])
        self.assertEqual(paging.lru(refs, 3).marks, "FFFHF")
        self.assertEqual(paging.lru(refs, 3).final, [1, 4, 3])


class Banker(unittest.TestCase):
    def test_silberschatz_state(self):
        self.assertTrue(banker.is_safe((3, 3, 2), ALLOC, MAXIMUM))
        self.assertTrue(banker.is_safe_order(["P1", "P3", "P4", "P2", "P0"], (3, 3, 2), ALLOC, MAXIMUM))
        self.assertFalse(banker.is_safe_order(["P0", "P1", "P2", "P3", "P4"], (3, 3, 2), ALLOC, MAXIMUM))
        self.assertEqual(banker.can_finish_now((3, 3, 2), ALLOC, MAXIMUM), ["P1", "P3"])

    def test_silberschatz_requests(self):
        self.assertTrue(banker.grant("P1", (1, 0, 2), (3, 3, 2), ALLOC, MAXIMUM))
        after = {**ALLOC, "P1": (3, 0, 2)}
        self.assertFalse(banker.grant("P4", (3, 3, 0), (2, 3, 0), after, MAXIMUM))  # not free
        self.assertFalse(banker.grant("P0", (0, 2, 0), (2, 3, 0), after, MAXIMUM))  # unsafe afterwards

    def test_unsafe(self):
        self.assertIsNone(banker.safe_order((0,), {"A": (1,), "B": (1,)}, {"A": (2,), "B": (2,)}))


class Races(unittest.TestCase):
    def test_lost_update(self):
        t = races.increments()
        self.assertEqual(races.outcomes([t, t]), [1, 2])
        self.assertEqual(races.interleavings([t, t]), 20)  # 6 steps, 3 each: 6!/(3!3!)
        self.assertEqual(races.ways_to_get(2, [t, t]), 2)

    def test_lock_fixes_it(self):
        t = races.increments(locked=True)
        self.assertEqual(races.outcomes([t, t]), [2])
        self.assertEqual(races.outcomes([t, t, t]), [3])


class Addresses(unittest.TestCase):
    def test_split_and_translate(self):
        self.assertEqual(addresses.split(5000, 4096), (1, 904))
        self.assertEqual(addresses.translate(5000, 4096, {1: 7}), 7 * 4096 + 904)
        self.assertEqual(addresses.translate(5000, 4096, {0: 3}), "page fault")
        self.assertEqual(addresses.offset_bits(4096), 12)
        self.assertEqual(addresses.page_count(32, 4096), 2**20)
        with self.assertRaises(ValueError):
            addresses.split(1, 1000)


class Bits(unittest.TestCase):
    def test_units(self):
        self.assertEqual(bits.values(8), 256)
        self.assertEqual(bits.largest(8), 255)
        self.assertEqual(bits.convert(1, "GiB", "MiB"), 1024)
        self.assertEqual(bits.convert(512, "MiB", "GiB"), 0.5)
        self.assertEqual(bits.to_hex(255), "FF")
        self.assertEqual(bits.bytes_of(32), 4)


if __name__ == "__main__":
    unittest.main()


class Disk(unittest.TestCase):
    def test_ostep_drives(self):
        # OSTEP ch. 37, Figure 37.5/37.6: random 4 KB reads.
        cheetah = disk.io_ms(4, 15_000, 4, 125)
        barracuda = disk.io_ms(9, 7_200, 4, 105)
        self.assertEqual(disk.rotation_ms(15_000), 4)
        self.assertAlmostEqual(cheetah, 6.03, places=2)
        self.assertAlmostEqual(barracuda, 13.2, places=1)
        self.assertAlmostEqual(disk.avg_rotation_ms(7_200), 4.17, places=2)
        # OSTEP's aside: 512 KB at 100 MB/s takes 5 ms.
        self.assertEqual(disk.transfer_ms(512, 100), 5)
        # Random 4 KB reads crawl; one big sequential read runs near the peak rate.
        self.assertLess(disk.rate_mb_s(4, cheetah), 1)
        self.assertGreater(disk.rate_mb_s(100 * 1024, disk.io_ms(4, 15_000, 100 * 1024, 125)), 120)

    def test_silberschatz_queue(self):
        # Head at 53, queue 98 183 37 122 14 124 65 67: FCFS 640 cylinders, SSTF 236.
        q = [98, 183, 37, 122, 14, 124, 65, 67]
        self.assertEqual(disk.distance(53, disk.fcfs(53, q)), 640)
        self.assertEqual(disk.sstf(53, q), [65, 67, 37, 14, 98, 122, 124, 183])
        self.assertEqual(disk.distance(53, disk.sstf(53, q)), 236)
        self.assertEqual(disk.elevator(53, q, up=False), [37, 14, 65, 67, 98, 122, 124, 183])
        self.assertEqual(disk.distance(53, disk.elevator(53, q, up=False)), 39 + 169)
        self.assertEqual(disk.elevator(53, q), [65, 67, 98, 122, 124, 183, 37, 14])
