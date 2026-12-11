import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import basics from './cards/01-basics.json';
import variables from './cards/02-variables.json';
import history from './cards/history.json';
import world from './cards/world.json';

const pythonPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...basics, ...variables, ...history, ...world] as Card[],
};

export default pythonPack;
