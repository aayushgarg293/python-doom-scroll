import type { Card, PackManifest } from './types';

/** The character a pack's checker uses to mask what differs on every computer (a commit's or a file version's code). */
export const MASK = '●';

/** Where a card's code starts, in words: its own `scene`, else the `says` of the shared setup it starts from. */
export function startingPoint(card: Card, manifest: PackManifest): string | undefined {
  if (card.scene) return card.scene;
  if (card.start) return manifest.setups?.find((s) => s.id === card.start)?.says;
  return undefined;
}

/** True when the card shows masked text anywhere a reader will see it. */
export function showsMask(card: Card): boolean {
  return [card.code, card.output, card.answer, ...(card.options ?? [])].some((text) => text?.includes(MASK));
}
