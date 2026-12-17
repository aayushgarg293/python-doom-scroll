import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this). Cards arrive in waves (see PLAN.md);
// the pack joins content/packs/index.ts with the first one.

const javascriptPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [] as Card[],
};

export default javascriptPack;
