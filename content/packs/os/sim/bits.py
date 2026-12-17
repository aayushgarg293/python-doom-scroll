"""Bits and bytes: sizes, powers of two, binary and hex."""

from __future__ import annotations

UNITS = {"B": 1, "KiB": 2**10, "MiB": 2**20, "GiB": 2**30, "TiB": 2**40}


def values(bits: int) -> int:
    """How many different values `bits` bits can hold."""
    return 2**bits


def largest(bits: int) -> int:
    """The biggest whole number `bits` bits can hold (counting from 0)."""
    return 2**bits - 1


def bytes_of(bits: int) -> float | int:
    whole, rest = divmod(bits, 8)
    return whole if not rest else bits / 8


def convert(amount: int, unit: str, to: str) -> int | float:
    """Convert between B, KiB, MiB, GiB and TiB (1 KiB = 1024 bytes)."""
    total = amount * UNITS[unit]
    whole, rest = divmod(total, UNITS[to])
    return whole if not rest else total / UNITS[to]


def to_binary(value: int) -> str:
    return format(value, "b")


def to_hex(value: int) -> str:
    return format(value, "X")


def from_binary(text: str) -> int:
    return int(text, 2)


def from_hex(text: str) -> int:
    return int(text, 16)
