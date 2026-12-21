/**
 * A picture of memory when a card's code ends: each name, and the objects the
 * names reach. Taken by scripts/verify_cards.py from a real run, never drawn by hand.
 */
export interface MemoryBox {
  /** The object's type, as Python names it: list, dict, int, str, or a class of the card's own. */
  type: string;
  /** A number, a piece of text, True/False or None: written in the box. */
  value?: string;
  /** What a container holds, in order. "#2" is an arrow to object 2; a dict's or object's items read "key: value". */
  items?: string[];
}

export interface MemoryPicture {
  /** Name → object number (1-based), in the order the code made the names. */
  names: Record<string, number>;
  objects: MemoryBox[];
}

export interface MemoryCell {
  /** A dict key or an attribute name, shown before the value. */
  key?: string;
  /** The value written in the cell, when it isn't an arrow. */
  text?: string;
  /** The object (1-based) an arrow from this cell points at. */
  ref?: number;
}

const REF = /^(.*): #(\d+)$|^#(\d+)$/;

/** Splits a box's item into its key (for dicts and objects), and its value or arrow. */
export function memoryCell(item: string, keyed: boolean): MemoryCell {
  const ref = REF.exec(item);
  if (ref) return ref[3] !== undefined ? { ref: Number(ref[3]) } : { key: ref[1], ref: Number(ref[2]) };
  if (keyed) {
    const split = keyedSplit(item);
    if (split) return split;
  }
  return { text: item };
}

/** "'chai': 2" → key 'chai', text 2. The key is a repr, so a colon inside quotes isn't the split. */
function keyedSplit(item: string): MemoryCell | undefined {
  let quote: string | null = null;
  for (let i = 0; i < item.length - 1; i++) {
    const ch = item[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
    } else if (ch === "'" || ch === '"') quote = ch;
    else if (ch === ':' && item[i + 1] === ' ') return { key: item.slice(0, i), text: item.slice(i + 2) };
  }
  return undefined;
}

/** Dicts and objects list key → value rows; lists, tuples and sets lay their cells side by side. */
export function isKeyed(box: MemoryBox): boolean {
  return box.items !== undefined && !['list', 'tuple', 'set', 'frozenset'].includes(box.type);
}

/** The names that point straight at each object (1-based), in the code's order. */
export function namesByObject(picture: MemoryPicture): Map<number, string[]> {
  const out = new Map<number, string[]>();
  for (const [name, n] of Object.entries(picture.names)) out.set(n, [...(out.get(n) ?? []), name]);
  return out;
}

/** In words, for screen readers: who points at what. */
export function describeMemory(picture: MemoryPicture): string {
  const byObject = namesByObject(picture);
  const parts = picture.objects.map((box, i) => {
    const names = byObject.get(i + 1) ?? [];
    const what = box.value !== undefined ? `${box.type} ${box.value}` : `${box.type} of ${box.items?.length ?? 0}`;
    return names.length ? `${names.join(' and ')} ${names.length > 1 ? 'point' : 'points'} at object ${i + 1}, a ${what}` : `object ${i + 1}, a ${what}`;
  });
  return `In memory: ${parts.join('; ')}.`;
}

/** Roughly how tall the picture is drawn, so a card can keep room for it when it appears after an answer. */
export function memoryHeight(picture: MemoryPicture, width: number, compact: boolean): number {
  const byObject = namesByObject(picture);
  const cellsPerRow = Math.max(2, Math.floor((width - 48 - 140) / (compact ? 54 : 60)));
  const rowHeight = compact ? 28 : 31;
  const rows = picture.objects.reduce((h, box, i) => {
    const cells = box.items ? (isKeyed(box) ? box.items.length : Math.ceil(Math.max(1, box.items.length) / cellsPerRow)) : 1;
    const names = (byObject.get(i + 1) ?? []).length * (compact ? 22 : 25);
    return h + Math.max(names, 16 + cells * rowHeight) + 12;
  }, 0);
  return (compact ? 10 : 14) + 20 + 20 + rows;
}
