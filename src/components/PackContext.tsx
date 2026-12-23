import { createContext, useContext } from 'react';

import type { Pack } from '../engine/types';
import { packWords, type PackWords } from '../engine/words';

export interface PackLook {
  pack: Pack;
  words: PackWords;
}

const fallbackPack: Pack = { manifest: { id: '', name: '', topics: [], cardFiles: [] }, cards: [] };

const PackContext = createContext<PackLook>({ pack: fallbackPack, words: packWords(fallbackPack.manifest) });

/** The open pack and its words, for the parts of a card that depend on the pack. */
export const PackProvider = PackContext.Provider;

export function usePackLook(): PackLook {
  return useContext(PackContext);
}
