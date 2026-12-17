import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import bigo from './cards/01-bigo.json';
import arrays from './cards/02-arrays.json';
import strings from './cards/03-strings.json';
import hashing from './cards/04-hashing.json';
import history from './cards/history.json';
import world from './cards/world.json';

const dsaPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...bigo, ...arrays, ...strings, ...hashing, ...history, ...world] as Card[],
};

export default dsaPack;
