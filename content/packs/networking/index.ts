import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this). The proofs/ folder is the checker's
// alone: its Python never ships in the app.

const networkingPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [] as Card[],
};

export default networkingPack;
