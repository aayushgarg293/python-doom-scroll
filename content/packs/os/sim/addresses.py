"""Virtual addresses and pages: split an address, translate it with a page table.

Addresses are plain whole numbers. A page size is a power of two (in bytes).
"""

from __future__ import annotations


def _check_size(page_size: int) -> None:
    if page_size < 1 or page_size & (page_size - 1):
        raise ValueError("page size must be a power of two")


def split(address: int, page_size: int) -> tuple[int, int]:
    """(page number, offset inside the page)."""
    _check_size(page_size)
    return address // page_size, address % page_size


def offset_bits(page_size: int) -> int:
    """How many of an address's low bits say where inside the page."""
    _check_size(page_size)
    return page_size.bit_length() - 1


def page_count(address_bits: int, page_size: int) -> int:
    """How many pages an address space of `address_bits` bits holds."""
    return 2 ** address_bits // page_size


def translate(address: int, page_size: int, table: dict) -> int | str:
    """The physical address, using `table` (page number -> frame number).
    A page missing from the table gives "page fault"."""
    page, offset = split(address, page_size)
    if page not in table:
        return "page fault"
    return table[page] * page_size + offset


def binary(value: int, width: int) -> str:
    return format(value, f"0{width}b")
